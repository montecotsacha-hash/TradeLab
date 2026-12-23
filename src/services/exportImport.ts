import type {
  AppData,
  Asset,
  BackupFile,
  CoachMessage,
  JournalComment,
  JournalEntry,
  LessonProgress,
  Portfolio,
  PortfolioSnapshot,
  Position,
  QuoteMode,
  StreakState,
  TradeReason,
  Transaction,
  UserSettings,
} from '../types';
import {
  ASSET_MAP,
  ASSET_CATEGORIES,
  SUPPORTED_CURRENCIES,
} from '../data/assets';
import { parseDecimalInput } from '../domain/decimal';
import { deriveStreakFromProgress, normalizeStreak } from '../domain/streak';
import { formatDuration } from '../domain/format';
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

function isDecimalString(value: unknown, opts: { positive?: boolean; nonNegative?: boolean } = {}): value is string {
  if (typeof value !== 'string') return false;
  const parsed = parseDecimalInput(value);
  if (!parsed) return false;
  if (opts.positive) return parsed.gt(0);
  if (opts.nonNegative) return parsed.gte(0);
  return true;
}

function decimalString(value: unknown, fallback = '0'): string {
  if (typeof value === 'string' && parseDecimalInput(value)) return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return fallback;
}

function stringValue(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function error(message: string): { ok: false; error: string } {
  return { ok: false, error: message };
}

function validateSettings(raw: unknown, nowIso: string): { ok: true; value: UserSettings } | { ok: false; error: string } {
  if (!isRecord(raw)) return error('Les paramètres sont absents ou invalides.');
  const defaults = createDefaultSettings(nowIso);
  const currency = typeof raw.currency === 'string' && (SUPPORTED_CURRENCIES as readonly string[]).includes(raw.currency)
    ? raw.currency
    : null;
  if (!currency) return error('La devise principale de la sauvegarde n’est pas prise en charge.');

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

  const settings: UserSettings = {
    id: 'user',
    name: stringValue(raw.name, '').slice(0, 60),
    currency,
    theme: typeof raw.theme === 'string' && themes.includes(raw.theme) ? (raw.theme as UserSettings['theme']) : 'system',
    accentColor: parseHexColor(stringValue(raw.accentColor, DEFAULT_ACCENT)) ?? DEFAULT_ACCENT,
    motion: typeof raw.motion === 'string' && motions.includes(raw.motion) ? (raw.motion as UserSettings['motion']) : 'system',
    hapticsEnabled: typeof raw.hapticsEnabled === 'boolean' ? raw.hapticsEnabled : defaults.hapticsEnabled,
    level: typeof raw.level === 'string' && levels.includes(raw.level) ? (raw.level as UserSettings['level']) : 'beginner',
    interestedMarkets: [...new Set(interestedMarkets)],
    learningGoals: [...new Set(learningGoals)],
    onboardingCompleted: raw.onboardingCompleted === true,
    disclaimerAcknowledgedAt: isDateString(raw.disclaimerAcknowledgedAt) ? raw.disclaimerAcknowledgedAt : null,
    marketDataMode: raw.marketDataMode === 'demo' ? 'demo' : 'auto',
    notificationsLastReadAt: isDateString(raw.notificationsLastReadAt) ? raw.notificationsLastReadAt : null,
    createdAt: isDateString(raw.createdAt) ? raw.createdAt : nowIso,
    updatedAt: isDateString(raw.updatedAt) ? raw.updatedAt : nowIso,
  };

  return { ok: true, value: settings };
}

function validatePortfolio(
  raw: unknown,
  settings: UserSettings,
  nowIso: string,
): { ok: true; value: Portfolio } | { ok: false; error: string } {
  if (!isRecord(raw)) return error('Le portefeuille est absent ou invalide.');
  if (!isDecimalString(raw.initialCapital, { nonNegative: true })) {
    return error('Le capital initial du portefeuille est invalide.');
  }
  if (!isDecimalString(raw.cash, { nonNegative: true })) {
    return error('Le solde disponible du portefeuille est invalide.');
  }
  const currency = stringValue(raw.currency, settings.currency);
  if (currency !== settings.currency) {
    return error('La devise du portefeuille ne correspond pas à la devise principale des paramètres.');
  }
  return {
    ok: true,
    value: {
      id: 'current',
      initialCapital: raw.initialCapital,
      cash: raw.cash,
      currency,
      createdAt: isDateString(raw.createdAt) ? raw.createdAt : nowIso,
      updatedAt: isDateString(raw.updatedAt) ? raw.updatedAt : nowIso,
    },
  };
}

function validatePosition(raw: unknown, index: number): { ok: true; value: Position } | { ok: false; error: string } {
  if (!isRecord(raw)) return error(`Position n°${index + 1} invalide.`);
  const assetId = stringValue(raw.assetId);
  const asset = ASSET_MAP[assetId];
  if (!asset || !asset.simulatable) return error(`Position n°${index + 1} : actif inconnu ou non simulable.`);
  if (typeof raw.id !== 'string' || !raw.id) return error(`Position n°${index + 1} : identifiant manquant.`);
  if (!isDecimalString(raw.quantity, { positive: true })) return error(`Position n°${index + 1} : quantité invalide.`);
  if (!isDecimalString(raw.avgEntryPrice, { positive: true })) return error(`Position n°${index + 1} : prix moyen invalide.`);
  if (!isDecimalString(raw.entryFees, { nonNegative: true })) return error(`Position n°${index + 1} : frais invalides.`);
  if (!isDecimalString(raw.costBasis, { nonNegative: true })) return error(`Position n°${index + 1} : coût de revient invalide.`);
  if (!isDateString(raw.openedAt)) return error(`Position n°${index + 1} : date d’ouverture invalide.`);
  for (const key of ['stopLoss', 'takeProfit'] as const) {
    const value = raw[key];
    if (value !== null && value !== undefined && !isDecimalString(value, { positive: true })) {
      return error(`Position n°${index + 1} : niveau ${key === 'stopLoss' ? 'stop-loss' : 'take-profit'} invalide.`);
    }
  }
  return {
    ok: true,
    value: {
      id: raw.id,
      assetId,
      quantity: raw.quantity,
      avgEntryPrice: raw.avgEntryPrice,
      entryFees: raw.entryFees,
      costBasis: raw.costBasis,
      openedAt: raw.openedAt,
      updatedAt: isDateString(raw.updatedAt) ? raw.updatedAt : raw.openedAt,
      status: 'open',
      stopLoss: typeof raw.stopLoss === 'string' && raw.stopLoss.trim() !== '' ? raw.stopLoss : null,
      takeProfit: typeof raw.takeProfit === 'string' && raw.takeProfit.trim() !== '' ? raw.takeProfit : null,
    },
  };
}

const QUOTE_MODES: QuoteMode[] = ['realtime', 'delayed', 'simulated'];
const TRADE_REASONS: TradeReason[] = ['manual', 'stop_loss', 'take_profit'];

function validateTransaction(raw: unknown, index: number): { ok: true; value: Transaction } | { ok: false; error: string } {
  if (!isRecord(raw)) return error(`Transaction n°${index + 1} invalide.`);
  const label = `Transaction n°${index + 1}`;
  if (typeof raw.id !== 'string' || !raw.id) return error(`${label} : identifiant manquant.`);
  const asset = ASSET_MAP[stringValue(raw.assetId)];
  if (!asset) return error(`${label} : actif inconnu.`);
  if (raw.type !== 'buy' && raw.type !== 'sell') return error(`${label} : sens invalide.`);
  if (!isDecimalString(raw.quantity, { positive: true })) return error(`${label} : quantité invalide.`);
  if (!isDecimalString(raw.price, { positive: true })) return error(`${label} : prix invalide.`);
  if (!isDecimalString(raw.conversionRate, { positive: true })) return error(`${label} : taux de conversion invalide.`);
  for (const key of ['amountQuote', 'amountPortfolio', 'fee'] as const) {
    if (!isDecimalString(raw[key], { nonNegative: true })) return error(`${label} : montant invalide.`);
  }
  if (!isDecimalString(raw.netCashFlow)) return error(`${label} : flux de trésorerie invalide.`);
  if (!isDecimalString(raw.realizedPnl)) return error(`${label} : résultat invalide.`);
  if (!isDateString(raw.date)) return error(`${label} : date invalide.`);
  const currency = stringValue(raw.portfolioCurrency);
  if (!(SUPPORTED_CURRENCIES as readonly string[]).includes(currency)) {
    return error(`${label} : devise de portefeuille invalide.`);
  }
  for (const key of ['entryPrice', 'exitPrice'] as const) {
    const value = raw[key];
    if (value !== null && value !== undefined && !isDecimalString(value, { positive: true })) {
      return error(`${label} : prix ${key === 'entryPrice' ? 'd’entrée' : 'de sortie'} invalide.`);
    }
  }
  const duration = raw.holdingDurationMs;
  if (duration !== null && duration !== undefined && (typeof duration !== 'number' || !Number.isFinite(duration) || duration < 0)) {
    return error(`${label} : durée de détention invalide.`);
  }
  const reason = typeof raw.reason === 'string' && (TRADE_REASONS as string[]).includes(raw.reason)
    ? (raw.reason as TradeReason)
    : 'manual';
  const quoteMode = typeof raw.quoteMode === 'string' && (QUOTE_MODES as string[]).includes(raw.quoteMode)
    ? (raw.quoteMode as QuoteMode)
    : 'simulated';

  return {
    ok: true,
    value: {
      id: raw.id,
      assetId: asset.id,
      type: raw.type,
      quantity: raw.quantity,
      price: raw.price,
      priceCurrency: stringValue(raw.priceCurrency, asset.currency),
      amountQuote: raw.amountQuote as string,
      conversionRate: raw.conversionRate as string,
      amountPortfolio: raw.amountPortfolio as string,
      fee: raw.fee as string,
      netCashFlow: raw.netCashFlow as string,
      realizedPnl: raw.realizedPnl as string,
      portfolioCurrency: currency,
      date: raw.date,
      positionId: stringValue(raw.positionId, 'position_inconnue'),
      entryPrice: typeof raw.entryPrice === 'string' && raw.entryPrice.trim() !== '' ? raw.entryPrice : null,
      exitPrice: typeof raw.exitPrice === 'string' && raw.exitPrice.trim() !== '' ? raw.exitPrice : null,
      holdingDurationMs: typeof duration === 'number' ? duration : null,
      reason,
      quantityBefore: decimalString(raw.quantityBefore, '0'),
      quantityAfter: decimalString(raw.quantityAfter, raw.quantity),
      quoteSource: stringValue(raw.quoteSource, 'Sauvegarde importée'),
      quoteMode,
      quoteTime: isDateString(raw.quoteTime) ? raw.quoteTime : raw.date,
      quoteIsDemo: raw.quoteIsDemo !== false,
    },
  };
}

function validateJournalEntry(raw: unknown, index: number, nowIso: string): { ok: true; value: JournalEntry } | { ok: false; error: string } {
  if (!isRecord(raw)) return error(`Note de journal n°${index + 1} invalide.`);
  if (typeof raw.id !== 'string' || !raw.id) return error(`Note de journal n°${index + 1} : identifiant manquant.`);
  if (typeof raw.transactionId !== 'string' || !raw.transactionId) {
    return error(`Note de journal n°${index + 1} : transaction associée manquante.`);
  }
  const confidenceRaw = raw.confidence;
  let confidence: number | null = null;
  if (confidenceRaw !== null && confidenceRaw !== undefined) {
    if (typeof confidenceRaw !== 'number' || !Number.isInteger(confidenceRaw) || confidenceRaw < 1 || confidenceRaw > 5) {
      return error(`Note de journal n°${index + 1} : niveau de confiance invalide.`);
    }
    confidence = confidenceRaw;
  }

  const comments: JournalComment[] = [];
  if (Array.isArray(raw.comments)) {
    for (const item of raw.comments) {
      if (isRecord(item) && typeof item.id === 'string' && typeof item.text === 'string' && isDateString(item.createdAt)) {
        comments.push({ id: item.id, text: item.text.slice(0, 4000), createdAt: item.createdAt });
      }
    }
  }

  const screenshot = raw.screenshotDataUrl;
  const validScreenshot =
    screenshot === null || screenshot === undefined
      ? null
      : typeof screenshot === 'string' && screenshot.startsWith('data:image/') && screenshot.length <= 6_000_000
        ? screenshot
        : undefined;
  if (validScreenshot === undefined) {
    return error(`Note de journal n°${index + 1} : capture d’écran invalide ou trop volumineuse.`);
  }

  return {
    ok: true,
    value: {
      id: raw.id,
      transactionId: raw.transactionId,
      reasoning: stringValue(raw.reasoning),
      hypothesis: stringValue(raw.hypothesis),
      objective: stringValue(raw.objective),
      risk: stringValue(raw.risk),
      confidence,
      learned: stringValue(raw.learned),
      comments,
      screenshotDataUrl: validScreenshot,
      screenshotName: typeof raw.screenshotName === 'string' ? raw.screenshotName : null,
      createdAt: isDateString(raw.createdAt) ? raw.createdAt : nowIso,
      updatedAt: isDateString(raw.updatedAt) ? raw.updatedAt : nowIso,
    },
  };
}

function validateLessonProgress(raw: unknown): Record<string, LessonProgress> {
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
      updatedAt: isDateString(value.updatedAt) ? value.updatedAt : new Date().toISOString(),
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

function validateCoachMessages(raw: unknown, index: number): { ok: true; value: CoachMessage } | { ok: false; error: string } {
  if (!isRecord(raw)) return error(`Message TradeCoach n°${index + 1} invalide.`);
  if (typeof raw.id !== 'string' || !raw.id) return error(`Message TradeCoach n°${index + 1} : identifiant manquant.`);
  if (raw.role !== 'user' && raw.role !== 'assistant') return error(`Message TradeCoach n°${index + 1} : rôle invalide.`);
  if (typeof raw.content !== 'string') return error(`Message TradeCoach n°${index + 1} : contenu invalide.`);
  if (!isDateString(raw.createdAt)) return error(`Message TradeCoach n°${index + 1} : date invalide.`);
  const toStringArray = (value: unknown) =>
    Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : undefined;
  return {
    ok: true,
    value: {
      id: raw.id,
      role: raw.role,
      content: raw.content,
      createdAt: raw.createdAt,
      followUps: toStringArray(raw.followUps),
      terms: toStringArray(raw.terms),
      lessonId: typeof raw.lessonId === 'string' ? raw.lessonId : null,
      entryId: typeof raw.entryId === 'string' ? raw.entryId : null,
    },
  };
}

function validateSnapshot(raw: unknown, index: number): { ok: true; value: PortfolioSnapshot } | { ok: false; error: string } {
  if (!isRecord(raw)) return error(`Point d’historique n°${index + 1} invalide.`);
  if (typeof raw.id !== 'string' || !raw.id) return error(`Point d’historique n°${index + 1} : identifiant manquant.`);
  if (!isDateString(raw.timestamp)) return error(`Point d’historique n°${index + 1} : date invalide.`);
  for (const key of ['totalValue', 'cash', 'positionsValue'] as const) {
    if (!isDecimalString(raw[key], { nonNegative: true })) {
      return error(`Point d’historique n°${index + 1} : valeur invalide.`);
    }
  }
  return {
    ok: true,
    value: {
      id: raw.id,
      timestamp: raw.timestamp,
      totalValue: raw.totalValue as string,
      cash: raw.cash as string,
      positionsValue: raw.positionsValue as string,
      ...(typeof raw.note === 'string' ? { note: raw.note.slice(0, 200) } : {}),
    },
  };
}

export type BackupDataResult = { ok: true; data: AppData } | { ok: false; error: string };

/** Valide et assainit les données d'une sauvegarde TradeLab. */
export function validateBackupData(raw: unknown): BackupDataResult {
  const nowIso = new Date().toISOString();
  if (!isRecord(raw)) return error('Les données de la sauvegarde sont invalides.');

  const settingsResult = validateSettings(raw.settings, nowIso);
  if (!settingsResult.ok) return settingsResult;
  const settings = settingsResult.value;

  const portfolioResult = validatePortfolio(raw.portfolio, settings, nowIso);
  if (!portfolioResult.ok) return portfolioResult;

  const positions: Position[] = [];
  if (!Array.isArray(raw.positions)) return error('La liste des positions est invalide.');
  for (let i = 0; i < raw.positions.length; i += 1) {
    const result = validatePosition(raw.positions[i], i);
    if (!result.ok) return result;
    positions.push(result.value);
  }
  if (new Set(positions.map((position) => position.assetId)).size !== positions.length) {
    return error('La sauvegarde contient plusieurs positions ouvertes pour le même actif.');
  }

  const transactions: Transaction[] = [];
  if (!Array.isArray(raw.transactions)) return error('La liste des transactions est invalide.');
  for (let i = 0; i < raw.transactions.length; i += 1) {
    const result = validateTransaction(raw.transactions[i], i);
    if (!result.ok) return result;
    transactions.push(result.value);
  }
  transactions.sort((a, b) => b.date.localeCompare(a.date));

  const journal: JournalEntry[] = [];
  if (!Array.isArray(raw.journal)) return error('La liste des notes de journal est invalide.');
  for (let i = 0; i < raw.journal.length; i += 1) {
    const result = validateJournalEntry(raw.journal[i], i, nowIso);
    if (!result.ok) return result;
    journal.push(result.value);
  }

  const favorites = Array.isArray(raw.favorites)
    ? [...new Set(raw.favorites.filter((item): item is string => typeof item === 'string' && Boolean(ASSET_MAP[item])))]
    : [];

  const coachMessages: CoachMessage[] = [];
  if (!Array.isArray(raw.coachMessages)) return error('L’historique TradeCoach est invalide.');
  for (let i = 0; i < raw.coachMessages.length; i += 1) {
    const result = validateCoachMessages(raw.coachMessages[i], i);
    if (!result.ok) return result;
    coachMessages.push(result.value);
  }
  coachMessages.sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  const snapshots: PortfolioSnapshot[] = [];
  if (!Array.isArray(raw.snapshots)) return error('L’historique du portefeuille est invalide.');
  for (let i = 0; i < raw.snapshots.length; i += 1) {
    const result = validateSnapshot(raw.snapshots[i], i);
    if (!result.ok) return result;
    snapshots.push(result.value);
  }
  snapshots.sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  const lessonProgress = validateLessonProgress(raw.lessonProgress);
  const data: AppData = {
    settings,
    portfolio: portfolioResult.value,
    positions,
    transactions,
    journal,
    lessonProgress,
    streak: validateStreak(raw.streak, lessonProgress),
    favorites,
    coachMessages,
    snapshots,
    contentUpdatedAt: isDateString(raw.contentUpdatedAt) ? raw.contentUpdatedAt : portfolioResult.value.updatedAt,
  };

  return { ok: true, data };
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

// ── Export CSV du journal ───────────────────────────────────────────────────

function csvEscape(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? '' : String(value);
  if (/[";\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function csvDecimal(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  return String(value).replace('.', ',');
}

const REASON_LABEL: Record<TradeReason, string> = {
  manual: 'Manuelle',
  stop_loss: 'Stop-loss automatique',
  take_profit: 'Take-profit automatique',
};

const QUOTE_MODE_LABEL: Record<QuoteMode, string> = {
  simulated: 'Simulée',
  realtime: 'Temps réel',
  delayed: 'Différé',
};

export function buildJournalCsv(
  transactions: Transaction[],
  journal: JournalEntry[],
  assets: Record<string, Asset> = ASSET_MAP,
): string {
  const headers = [
    'Date',
    'Actif',
    'Symbole',
    'Type',
    'Quantité',
    'Prix d’exécution',
    'Devise de cotation',
    'Montant en devise de cotation',
    'Taux de conversion',
    'Montant en devise du portefeuille',
    'Frais simulés',
    'Devise du portefeuille',
    'Flux net',
    'Résultat réalisé',
    'Prix d’entrée moyen',
    'Prix de sortie',
    'Durée de détention',
    'Origine',
    'Source de la cotation',
    'Mode de cotation',
    'Données simulées',
    'Pourquoi',
    'Hypothèse',
    'Objectif',
    'Risque identifié',
    'Confiance (1-5)',
    'Enseignement',
    'Commentaires',
  ];

  const journalByTransaction = new Map(journal.map((entry) => [entry.transactionId, entry]));
  const lines = [headers.map(csvEscape).join(';')];

  for (const transaction of transactions) {
    const asset = assets[transaction.assetId];
    const entry = journalByTransaction.get(transaction.id);
    const row = [
      transaction.date,
      asset?.name ?? transaction.assetId,
      asset?.symbol ?? transaction.assetId,
      transaction.type === 'buy' ? 'Achat' : 'Vente',
      csvDecimal(transaction.quantity),
      csvDecimal(transaction.price),
      transaction.priceCurrency,
      csvDecimal(transaction.amountQuote),
      transaction.conversionRate,
      csvDecimal(transaction.amountPortfolio),
      csvDecimal(transaction.fee),
      transaction.portfolioCurrency,
      csvDecimal(transaction.netCashFlow),
      transaction.type === 'sell' ? csvDecimal(transaction.realizedPnl) : '',
      transaction.entryPrice ? csvDecimal(transaction.entryPrice) : '',
      transaction.exitPrice ? csvDecimal(transaction.exitPrice) : '',
      transaction.holdingDurationMs !== null ? formatDuration(transaction.holdingDurationMs) : '',
      REASON_LABEL[transaction.reason],
      transaction.quoteSource,
      QUOTE_MODE_LABEL[transaction.quoteMode],
      transaction.quoteIsDemo ? 'Oui' : 'Non',
      entry?.reasoning ?? '',
      entry?.hypothesis ?? '',
      entry?.objective ?? '',
      entry?.risk ?? '',
      entry?.confidence ?? '',
      entry?.learned ?? '',
      entry?.comments.map((comment) => comment.text).join(' | ') ?? '',
    ];
    lines.push(row.map(csvEscape).join(';'));
  }

  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

export function downloadJournalCsv(transactions: Transaction[], journal: JournalEntry[]): ExportOutcome {
  const csv = buildJournalCsv(transactions, journal);
  const filename = `tradelab-journal-${dateStamp()}.csv`;
  if (saveTextFileToDevice(filename, 'text/csv', csv)) return 'saved';
  downloadBlob(filename, new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  return 'downloaded';
}
