import type {
  AppData,
  BackupFile,
  CoachMessage,
  LessonProgress,
  StreakState,
  UserSettings,
} from '../types';
import {
  ASSET_MAP,
  ASSET_CATEGORIES,
  SUPPORTED_CURRENCIES,
} from '../data/assets';
import { deriveStreakFromProgress, normalizeStreak } from '../domain/streak';
import { parseHexColor, DEFAULT_ACCENT } from '../theme/scheme';
import { APP_VERSION, BACKUP_SCHEMA_VERSION, createDefaultSettings } from '../state/defaults';
import { saveTextFileToDevice } from './native';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isDateString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '' && Number.isFinite(Date.parse(value));
}

function stringValue(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function error(message: string): { ok: false; error: string } {
  return { ok: false, error: message };
}

/** Ancien accent par défaut (bleu-gris) → violet Material You (migration douce). */
export function normalizeAccentColor(value: unknown): string {
  const parsed = parseHexColor(stringValue(value, DEFAULT_ACCENT)) ?? DEFAULT_ACCENT;
  return parsed.toUpperCase() === '#586A82' ? DEFAULT_ACCENT : parsed;
}

/** Construit des paramètres propres : les champs hérités (simulateur, etc.) sont ignorés. */
function normalizeSettings(raw: UnknownRecord, nowIso: string, fallbackCurrency: string): UserSettings {
  const defaults = createDefaultSettings(nowIso);
  const currency = typeof raw.currency === 'string' && (SUPPORTED_CURRENCIES as readonly string[]).includes(raw.currency)
    ? raw.currency
    : fallbackCurrency;

  const categories = ASSET_CATEGORIES.map((category) => category.id);
  const interestedMarkets = Array.isArray(raw.interestedMarkets)
    ? raw.interestedMarkets.filter((item): item is UserSettings['interestedMarkets'][number] =>
        typeof item === 'string' && (categories as string[]).includes(item),
      )
    : defaults.interestedMarkets;
  const validGoals = ['understand-markets', 'manage-position', 'asset-classes', 'discipline', 'financial-analysis'];
  const learningGoals = Array.isArray(raw.learningGoals)
    ? raw.learningGoals.filter((item): item is UserSettings['learningGoals'][number] =>
        typeof item === 'string' && validGoals.includes(item),
      )
    : [];
  const themes = ['system', 'light', 'dark'];
  const motions = ['system', 'reduced', 'full'];
  const levels = ['beginner', 'intermediate', 'advanced'];

  // Migration unique : un ancien profil resté sur « Système » (sans marqueur) passe en « Complètes ».
  // Les réglages réenregistrés portent motionMigrated: true : un choix explicite de « Système » est conservé.
  const requestedMotion =
    typeof raw.motion === 'string' && motions.includes(raw.motion)
      ? (raw.motion as UserSettings['motion'])
      : defaults.motion;
  const motion: UserSettings['motion'] = raw.motionMigrated !== true && requestedMotion === 'system' ? 'full' : requestedMotion;

  const settings: UserSettings = {
    id: 'user',
    name: stringValue(raw.name, '').slice(0, 60),
    currency,
    theme: typeof raw.theme === 'string' && themes.includes(raw.theme) ? (raw.theme as UserSettings['theme']) : 'system',
    accentColor: normalizeAccentColor(raw.accentColor),
    motion,
    motionMigrated: true,
    hapticsEnabled: typeof raw.hapticsEnabled === 'boolean' ? raw.hapticsEnabled : defaults.hapticsEnabled,
    level: typeof raw.level === 'string' && levels.includes(raw.level) ? (raw.level as UserSettings['level']) : 'beginner',
    interestedMarkets: [...new Set(interestedMarkets)],
    learningGoals: [...new Set(learningGoals)],
    onboardingCompleted: raw.onboardingCompleted === true,
    disclaimerAcknowledgedAt: isDateString(raw.disclaimerAcknowledgedAt) ? raw.disclaimerAcknowledgedAt : null,
    notificationsLastReadAt: isDateString(raw.notificationsLastReadAt) ? raw.notificationsLastReadAt : null,
    createdAt: isDateString(raw.createdAt) ? raw.createdAt : nowIso,
    updatedAt: isDateString(raw.updatedAt) ? raw.updatedAt : nowIso,
  };

  return settings;
}

function validateSettings(raw: unknown, nowIso: string): { ok: true; value: UserSettings } | { ok: false; error: string } {
  if (!isRecord(raw)) return error('Les paramètres sont absents ou invalides.');
  if (typeof raw.currency !== 'string' || !(SUPPORTED_CURRENCIES as readonly string[]).includes(raw.currency)) {
    return error('La devise principale de la sauvegarde n’est pas prise en charge.');
  }
  return { ok: true, value: normalizeSettings(raw, nowIso, 'EUR') };
}

function validateLessonProgress(raw: unknown, nowIso: string): Record<string, LessonProgress> {
  const result: Record<string, LessonProgress> = {};
  if (!isRecord(raw)) return result;
  for (const [lessonId, value] of Object.entries(raw)) {
    if (!isRecord(value)) continue;
    if (typeof value.completed !== 'boolean') continue;
    const score = value.score;
    if (score !== null && score !== undefined && (typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > 100)) {
      continue;
    }
    const progress = typeof value.progress === 'number' && Number.isFinite(value.progress) ? Math.max(0, Math.min(100, value.progress)) : 0;
    const attempts = typeof value.attempts === 'number' && Number.isFinite(value.attempts) ? Math.max(0, Math.floor(value.attempts)) : 0;
    result[lessonId] = {
      id: typeof value.id === 'string' ? value.id : lessonId,
      lessonId,
      completed: value.completed,
      progress,
      score: typeof score === 'number' ? score : null,
      attempts,
      completedAt: isDateString(value.completedAt) ? value.completedAt : null,
      updatedAt: isDateString(value.updatedAt) ? value.updatedAt : nowIso,
    };
  }
  return result;
}

function validateStreak(raw: unknown, progress: Record<string, LessonProgress>): StreakState {
  // Sauvegardes antérieures à la série : on la reconstruit depuis les leçons terminées.
  if (!isRecord(raw)) return deriveStreakFromProgress(progress);
  const normalized = normalizeStreak(raw);
  if (!normalized.lastActiveDate && normalized.activeDates.length === 0) return deriveStreakFromProgress(progress);
  return normalized;
}

function validateCoachMessages(raw: unknown): CoachMessage[] {
  const messages: CoachMessage[] = [];
  if (!Array.isArray(raw)) return messages;
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!isRecord(item)) continue;
    if (typeof item.id !== 'string' || !item.id) continue;
    if (item.role !== 'user' && item.role !== 'assistant') continue;
    if (typeof item.content !== 'string') continue;
    if (!isDateString(item.createdAt)) continue;
    const toStringArray = (value: unknown) =>
      Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : undefined;
    messages.push({
      id: item.id,
      role: item.role,
      content: item.content,
      createdAt: item.createdAt,
      followUps: toStringArray(item.followUps),
      terms: toStringArray(item.terms),
      lessonId: typeof item.lessonId === 'string' ? item.lessonId : null,
      entryId: typeof item.entryId === 'string' ? item.entryId : null,
    });
  }
  messages.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return messages;
}

/** Assainit le contenu métier d'une sauvegarde ou d'un état local (hors paramètres, déjà validés). */
function sanitizeAppData(raw: UnknownRecord, settings: UserSettings, nowIso: string): AppData {
  const favorites = Array.isArray(raw.favorites)
    ? [...new Set(raw.favorites.filter((item): item is string => typeof item === 'string' && Boolean(ASSET_MAP[item])))]
    : [];
  const lessonProgress = validateLessonProgress(raw.lessonProgress, nowIso);
  return {
    settings,
    lessonProgress,
    streak: validateStreak(raw.streak, lessonProgress),
    favorites,
    coachMessages: validateCoachMessages(raw.coachMessages),
    contentUpdatedAt: isDateString(raw.contentUpdatedAt) ? raw.contentUpdatedAt : settings.updatedAt,
  };
}

/**
 * Assainit les données relues dans IndexedDB, y compris celles écrites par les anciennes versions.
 * Les magasins du simulateur ne sont plus lus ; les champs hérités sont ignorés.
 * Retourne null si aucune donnée exploitable n'existe (premier lancement).
 */
export function sanitizeStoredData(raw: unknown, nowIso = new Date().toISOString()): AppData | null {
  if (!isRecord(raw) || !isRecord(raw.settings)) return null;
  return sanitizeAppData(raw, normalizeSettings(raw.settings, nowIso, 'EUR'), nowIso);
}

export type BackupDataResult = { ok: true; data: AppData } | { ok: false; error: string };

/**
 * Valide et assainit les données d'une sauvegarde TradeLab.
 * Les champs des anciennes sauvegardes liés au simulateur sont ignorés.
 */
export function validateBackupData(raw: unknown): BackupDataResult {
  const nowIso = new Date().toISOString();
  if (!isRecord(raw)) return error('Les données de la sauvegarde sont invalides.');

  const settingsResult = validateSettings(raw.settings, nowIso);
  if (!settingsResult.ok) return settingsResult;

  return { ok: true, data: sanitizeAppData(raw, settingsResult.value, nowIso) };
}

/** Valide un fichier de sauvegarde complet. */
export function validateBackupFile(input: unknown): { ok: true; backup: BackupFile } | { ok: false; error: string } {
  if (!isRecord(input)) return error('Ce fichier n’est pas une sauvegarde TradeLab valide.');
  if (input.app !== 'TradeLab') return error('Ce fichier ne provient pas de TradeLab.');
  if (input.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    return error(`Version de sauvegarde non prise en charge (attendu : ${BACKUP_SCHEMA_VERSION}).`);
  }
  const dataResult = validateBackupData(input.data);
  if (!dataResult.ok) return dataResult;
  return {
    ok: true,
    backup: {
      app: 'TradeLab',
      schemaVersion: BACKUP_SCHEMA_VERSION,
      exportedAt: isDateString(input.exportedAt) ? input.exportedAt : new Date().toISOString(),
      appVersion: typeof input.appVersion === 'string' ? input.appVersion : APP_VERSION,
      data: dataResult.data,
    },
  };
}

export function buildBackupFile(data: AppData): BackupFile {
  return {
    app: 'TradeLab',
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    appVersion: APP_VERSION,
    data,
  };
}

// ── Téléchargements ─────────────────────────────────────────────────────────

export function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Laisse au navigateur le temps de lire le fichier avant de libérer l'URL.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function dateStamp(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export type ExportOutcome = 'saved' | 'downloaded';

export function downloadBackup(data: AppData): ExportOutcome {
  const backup = buildBackupFile(data);
  const json = JSON.stringify(backup, null, 2);
  const filename = `tradelab-sauvegarde-${dateStamp()}.json`;
  if (saveTextFileToDevice(filename, 'application/json', json)) return 'saved';
  downloadBlob(filename, new Blob([json], { type: 'application/json;charset=utf-8' }));
  return 'downloaded';
}
