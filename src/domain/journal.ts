import type { AppData, LessonProgress } from '../types';
import { COURSE_BADGES, COURSE_MODULES } from '../data/courseMeta';
import { computeBadges, findLesson, getOverallProgress } from './academy';
import { getStreakSummary, getStreakWeek, localDateKey } from './streak';

/**
 * Statistiques essentielles du Journal : chiffres clés de progression,
 * activité des sept derniers jours et dernières actions enregistrées.
 * Fonctions pures pour être testées sans React ni IndexedDB.
 */

export type JournalActivityKind = 'lesson-completed' | 'lesson-attempt' | 'coach';

export interface JournalActivityItem {
  id: string;
  kind: JournalActivityKind;
  title: string;
  detail: string;
  /** Date ISO de l'activité (pour l'affichage et le tri). */
  at: string;
  lessonId?: string;
}

export interface JournalWeekDay {
  key: string;
  letter: string;
  /** Nombre de leçons terminées ce jour-là. */
  count: number;
  /** Vrai si au moins une leçon a été terminée ce jour-là (les barres ne comptent que les leçons). */
  active: boolean;
  today: boolean;
}

export interface JournalStats {
  completed: number;
  total: number;
  pct: number;
  levelLabel: string;
  modulesCompleted: number;
  modulesTotal: number;
  averageScore: number | null;
  streak: number;
  longestStreak: number;
  activeToday: boolean;
  streakMessage: string;
  activeDays: number;
  quizAttempts: number;
  coachQuestions: number;
  badgesEarned: number;
  badgesTotal: number;
  week: JournalWeekDay[];
  weekCount: number;
  recent: JournalActivityItem[];
}

const MAX_RECENT = 8;

function parseTime(value: string | null | undefined): number {
  if (!value) return Number.NaN;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : Number.NaN;
}

function cleanExcerpt(text: string, maxLength = 84): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat.length <= maxLength) return flat;
  return `${flat.slice(0, maxLength - 1).trimEnd()}…`;
}

function lessonTitle(lessonId: string): string {
  return findLesson(lessonId)?.title ?? lessonId;
}

function attemptCount(record: LessonProgress): number {
  const raw = Number.isFinite(record.attempts) ? Math.max(0, Math.floor(record.attempts)) : 0;
  // Une leçon terminée a nécessairement été tentée au moins une fois.
  return record.completed ? Math.max(raw, 1) : raw;
}

export function computeJournalStats(data: AppData, now = new Date()): JournalStats {
  const progress = data.lessonProgress ?? {};
  const overall = getOverallProgress(progress);
  const streakSummary = getStreakSummary(data.streak, now);
  const streakWeek = getStreakWeek(data.streak, now);
  const badges = computeBadges(progress);

  const todayKey = localDateKey(now);
  const activeDayKeys = new Set<string>(Array.isArray(data.streak?.activeDates) ? data.streak.activeDates : []);
  const completedPerDay = new Map<string, number>();

  let quizAttempts = 0;
  const recent: JournalActivityItem[] = [];

  for (const record of Object.values(progress)) {
    if (!record || typeof record.lessonId !== 'string') continue;
    const attempts = attemptCount(record);
    quizAttempts += attempts;

    const title = lessonTitle(record.lessonId);
    const completionDate = record.completedAt ?? record.updatedAt;
    const completionTime = parseTime(completionDate);

    if (record.completed) {
      if (Number.isFinite(completionTime)) {
        const dayKey = localDateKey(new Date(completionTime));
        activeDayKeys.add(dayKey);
        completedPerDay.set(dayKey, (completedPerDay.get(dayKey) ?? 0) + 1);
      }
      recent.push({
        id: `done:${record.lessonId}`,
        kind: 'lesson-completed',
        title,
        detail: typeof record.score === 'number' ? `Leçon validée · score ${Math.round(record.score)} %` : 'Leçon validée',
        at: completionDate,
        lessonId: record.lessonId,
      });
      continue;
    }

    // Leçon commencée ou quiz tenté sans validation : on garde une trace discrète.
    if (attempts > 0 || record.progress > 0) {
      const updatedTime = parseTime(record.updatedAt);
      if (Number.isFinite(updatedTime)) {
        recent.push({
          id: `try:${record.lessonId}`,
          kind: 'lesson-attempt',
          title,
          detail: attempts > 0 ? `Quiz tenté · ${attempts} tentative${attempts > 1 ? 's' : ''}` : 'Leçon commencée',
          at: record.updatedAt,
          lessonId: record.lessonId,
        });
      }
    }
  }

  let coachQuestions = 0;
  for (const message of data.coachMessages ?? []) {
    if (!message || message.role !== 'user') continue;
    coachQuestions += 1;
    const time = parseTime(message.createdAt);
    if (!Number.isFinite(time)) continue;
    recent.push({
      id: `coach:${message.id}`,
      kind: 'coach',
      title: 'Question à TradeCoach',
      detail: cleanExcerpt(message.content),
      at: message.createdAt,
    });
  }

  recent.sort((a, b) => {
    const ta = parseTime(a.at);
    const tb = parseTime(b.at);
    return (Number.isFinite(tb) ? tb : 0) - (Number.isFinite(ta) ? ta : 0);
  });

  const week: JournalWeekDay[] = streakWeek.map((day) => {
    const count = completedPerDay.get(day.key) ?? 0;
    return {
      key: day.key,
      letter: day.letter,
      count,
      active: count > 0,
      today: day.today,
    };
  });

  return {
    completed: overall.completed,
    total: overall.total,
    pct: overall.pct,
    levelLabel: overall.levelLabel,
    modulesCompleted: overall.modulesCompleted,
    modulesTotal: COURSE_MODULES.length,
    averageScore: overall.averageScore,
    streak: streakSummary.current,
    longestStreak: streakSummary.longest,
    activeToday: streakSummary.activeToday || activeDayKeys.has(todayKey),
    streakMessage: streakSummary.message,
    activeDays: activeDayKeys.size,
    quizAttempts,
    coachQuestions,
    badgesEarned: badges.filter((badge) => badge.earned).length,
    badgesTotal: COURSE_BADGES.length,
    week,
    weekCount: week.reduce((sum, day) => sum + day.count, 0),
    recent: recent.slice(0, MAX_RECENT),
  };
}
