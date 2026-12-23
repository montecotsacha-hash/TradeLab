import type { LessonProgress, StreakState } from '../types';

/**
 * Série d'apprentissage (« streak ») : nombre de jours consécutifs avec au moins
 * une leçon validée. Les dates sont stockées en heure locale (YYYY-MM-DD) pour
 * qu'une session à 23 h 50 compte bien pour le jour de l'utilisateur.
 */

const MAX_ACTIVE_DATES = 400;
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100, 180, 365] as const;
const DAY_LETTERS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'] as const;

export interface StreakAttemptOutcome {
  /** Série effective juste après la tentative. */
  current: number;
  /** Vrai si la tentative a démarré ou prolongé la série aujourd'hui. */
  increased: boolean;
  /** Vrai si c'était la première activité de la journée. */
  firstToday: boolean;
}

export interface StreakDay {
  key: string;
  letter: string;
  dayNumber: number;
  active: boolean;
  today: boolean;
  yesterday: boolean;
}

export interface StreakSummary {
  /** Série affichée : reste valable toute la journée du lendemain. */
  current: number;
  longest: number;
  activeToday: boolean;
  atRisk: boolean;
  message: string;
  nextMilestone: number | null;
  daysToMilestone: number | null;
}

export function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function dateFromKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function shiftDateKey(key: string, days: number): string {
  const date = dateFromKey(key);
  date.setDate(date.getDate() + days);
  return localDateKey(date);
}

export function createEmptyStreak(): StreakState {
  return { current: 0, longest: 0, lastActiveDate: null, activeDates: [] };
}

/** Assainit une série lue depuis IndexedDB, une sauvegarde ou le cloud. */
export function normalizeStreak(raw: unknown): StreakState {
  if (typeof raw !== 'object' || raw === null) return createEmptyStreak();
  const value = raw as Partial<StreakState> & { lastActiveDate?: unknown; activeDates?: unknown };
  const toCount = (input: unknown) =>
    typeof input === 'number' && Number.isFinite(input) ? Math.max(0, Math.floor(input)) : 0;
  const activeDates = Array.isArray(value.activeDates)
    ? [...new Set(value.activeDates.filter((item): item is string => typeof item === 'string' && DATE_KEY_RE.test(item)))].sort()
    : [];
  const rawLast = typeof value.lastActiveDate === 'string' && DATE_KEY_RE.test(value.lastActiveDate) ? value.lastActiveDate : null;
  const lastActiveDate = rawLast ?? (activeDates.length > 0 ? activeDates[activeDates.length - 1] : null);
  const longest = Math.max(toCount(value.longest), toCount(value.current));
  // La série courante n'est pas plafonnée par l'historique tronqué à 400 dates :
  // un usage quotidien de plus d'un an doit conserver sa série complète.
  const current = lastActiveDate ? toCount(value.current) : 0;
  return {
    current,
    longest: Math.max(longest, current),
    lastActiveDate,
    activeDates: activeDates.slice(-MAX_ACTIVE_DATES),
  };
}

/** Série encore « vivante » à la date donnée : hier reste valable jusqu'à ce soir. */
export function getEffectiveStreak(streak: StreakState | null | undefined, now = new Date()): number {
  if (!streak || streak.current <= 0 || !streak.lastActiveDate) return 0;
  const today = localDateKey(now);
  const yesterday = shiftDateKey(today, -1);
  return streak.lastActiveDate === today || streak.lastActiveDate === yesterday ? streak.current : 0;
}

/**
 * Enregistre une activité (leçon validée) à la date `now`.
 * - Deux activités le même jour ne comptent qu'une fois.
 * - Une activité le lendemain prolonge la série.
 * - Après un jour manqué, une nouvelle série démarre à 1 ; le record est conservé.
 */
export function registerActivity(streak: StreakState | null | undefined, now = new Date()): StreakState {
  const base = normalizeStreak(streak);
  const today = localDateKey(now);
  const activeDates = base.activeDates.includes(today)
    ? base.activeDates
    : [...base.activeDates, today].sort().slice(-MAX_ACTIVE_DATES);

  if (base.lastActiveDate === today) {
    return { ...base, activeDates };
  }

  const previous = getEffectiveStreak(base, now);
  const current = previous + 1;
  return {
    current,
    longest: Math.max(base.longest, current),
    lastActiveDate: today,
    activeDates,
  };
}

/** Reconstruit une série à partir des leçons déjà terminées (migration d'anciennes données). */
export function deriveStreakFromProgress(progress: Record<string, LessonProgress> | null | undefined, now = new Date()): StreakState {
  if (!progress) return createEmptyStreak();
  const days = new Set<string>();
  for (const record of Object.values(progress)) {
    if (!record?.completed || !record.completedAt) continue;
    const date = new Date(record.completedAt);
    if (!Number.isNaN(date.getTime())) days.add(localDateKey(date));
  }
  let streak = createEmptyStreak();
  for (const key of [...days].sort()) {
    // Midi local évite les changements d'heure autour de minuit.
    streak = registerActivity(streak, dateFromKey(key));
  }
  void now;
  return streak;
}

/** Sept derniers jours (du plus ancien à aujourd'hui) pour la frise de série. */
export function getStreakWeek(streak: StreakState | null | undefined, now = new Date()): StreakDay[] {
  const active = new Set(streak?.activeDates ?? []);
  const todayKey = localDateKey(now);
  const yesterdayKey = shiftDateKey(todayKey, -1);
  const days: StreakDay[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const key = shiftDateKey(todayKey, -offset);
    const date = dateFromKey(key);
    days.push({
      key,
      letter: DAY_LETTERS[date.getDay()],
      dayNumber: date.getDate(),
      active: active.has(key),
      today: key === todayKey,
      yesterday: key === yesterdayKey,
    });
  }
  return days;
}

export function getStreakSummary(streak: StreakState | null | undefined, now = new Date()): StreakSummary {
  const normalized = normalizeStreak(streak);
  const current = getEffectiveStreak(normalized, now);
  const today = localDateKey(now);
  const activeToday = normalized.lastActiveDate === today;
  const atRisk = current > 0 && !activeToday;
  const nextMilestone = STREAK_MILESTONES.find((milestone) => milestone > current) ?? null;
  let message: string;
  if (current === 0) {
    message = normalized.longest > 0
      ? `Nouvelle série à lancer : valide une leçon aujourd'hui. Record personnel : ${normalized.longest} jour${normalized.longest > 1 ? 's' : ''}.`
      : "Lance ta série : valide une leçon aujourd'hui et reviens demain pour l'allonger.";
  } else if (activeToday) {
    message = current === 1
      ? "Série lancée aujourd'hui ! Reviens demain pour la prolonger."
      : `Série assurée aujourd'hui. Reviens demain pour la prolonger.`;
  } else {
    message = `Plus qu'une leçon aujourd'hui pour garder ta série de ${current} jour${current > 1 ? 's' : ''} !`;
  }
  return {
    current,
    longest: Math.max(normalized.longest, current),
    activeToday,
    atRisk,
    message,
    nextMilestone,
    daysToMilestone: nextMilestone !== null ? nextMilestone - current : null,
  };
}
