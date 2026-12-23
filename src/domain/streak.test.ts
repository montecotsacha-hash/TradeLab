import { describe, expect, it } from 'vitest';
import type { LessonProgress } from '../types';
import {
  createEmptyStreak,
  deriveStreakFromProgress,
  getEffectiveStreak,
  getStreakSummary,
  getStreakWeek,
  localDateKey,
  normalizeStreak,
  registerActivity,
} from './streak';

const day = (year: number, month: number, date: number, hour = 10) => new Date(year, month - 1, date, hour, 0, 0);

function progressAt(isoDates: string[]): Record<string, LessonProgress> {
  const progress: Record<string, LessonProgress> = {};
  isoDates.forEach((iso, index) => {
    progress[`l${index}`] = {
      id: `l${index}`,
      lessonId: `l${index}`,
      completed: true,
      progress: 100,
      score: 100,
      attempts: 1,
      completedAt: iso,
      updatedAt: iso,
    };
  });
  return progress;
}

describe('Série d’apprentissage (streak)', () => {
  it('démarre à 1 le premier jour et ne compte qu’une fois par jour', () => {
    const first = registerActivity(createEmptyStreak(), day(2026, 3, 10, 9));
    expect(first.current).toBe(1);
    expect(first.longest).toBe(1);
    expect(first.lastActiveDate).toBe('2026-03-10');

    const again = registerActivity(first, day(2026, 3, 10, 22));
    expect(again.current).toBe(1);
    expect(again.activeDates).toEqual(['2026-03-10']);
  });

  it('prolonge la série les jours consécutifs et garde le record', () => {
    let streak = createEmptyStreak();
    streak = registerActivity(streak, day(2026, 3, 10));
    streak = registerActivity(streak, day(2026, 3, 11));
    streak = registerActivity(streak, day(2026, 3, 12));
    expect(streak.current).toBe(3);
    expect(streak.longest).toBe(3);
    expect(streak.activeDates).toEqual(['2026-03-10', '2026-03-11', '2026-03-12']);
  });

  it('repart à 1 après un jour manqué sans effacer le record', () => {
    let streak = createEmptyStreak();
    streak = registerActivity(streak, day(2026, 3, 10));
    streak = registerActivity(streak, day(2026, 3, 11));
    streak = registerActivity(streak, day(2026, 3, 12));
    const restarted = registerActivity(streak, day(2026, 3, 14));
    expect(restarted.current).toBe(1);
    expect(restarted.longest).toBe(3);
    expect(restarted.lastActiveDate).toBe('2026-03-14');
  });

  it('garde la série vivante toute la journée du lendemain puis l’éteint', () => {
    const streak = registerActivity(createEmptyStreak(), day(2026, 3, 10));
    expect(getEffectiveStreak(streak, day(2026, 3, 10, 23))).toBe(1);
    expect(getEffectiveStreak(streak, day(2026, 3, 11, 8))).toBe(1);
    expect(getEffectiveStreak(streak, day(2026, 3, 12))).toBe(0);
  });

  it('résume la série, l’alerte du jour et le prochain palier', () => {
    const streak = registerActivity(registerActivity(createEmptyStreak(), day(2026, 3, 10)), day(2026, 3, 11));
    const atRisk = getStreakSummary(streak, day(2026, 3, 12, 9));
    expect(atRisk.current).toBe(2);
    expect(atRisk.atRisk).toBe(true);
    expect(atRisk.activeToday).toBe(false);
    expect(atRisk.message).toContain("Plus qu'une leçon");
    expect(atRisk.nextMilestone).toBe(3);
    expect(atRisk.daysToMilestone).toBe(1);

    const secured = getStreakSummary(registerActivity(streak, day(2026, 3, 12)), day(2026, 3, 12, 9));
    expect(secured.current).toBe(3);
    expect(secured.activeToday).toBe(true);
    expect(secured.atRisk).toBe(false);
    expect(secured.nextMilestone).toBe(7);
  });

  it('construit la frise des sept derniers jours avec aujourd’hui en dernier', () => {
    let streak = createEmptyStreak();
    streak = registerActivity(streak, day(2026, 3, 11));
    streak = registerActivity(streak, day(2026, 3, 12));
    const week = getStreakWeek(streak, day(2026, 3, 12, 18));
    expect(week).toHaveLength(7);
    expect(week[week.length - 1]).toMatchObject({ key: '2026-03-12', active: true, today: true });
    expect(week[week.length - 2]).toMatchObject({ key: '2026-03-11', active: true, yesterday: true });
    expect(week[0].key).toBe('2026-03-06');
    expect(week.filter((item) => item.active)).toHaveLength(2);
  });

  it('reconstruit une série depuis d’anciennes leçons terminées et assainit les données', () => {
    const progress = progressAt([
      day(2026, 3, 9, 12).toISOString(),
      day(2026, 3, 10, 12).toISOString(),
      day(2026, 3, 11, 12).toISOString(),
      day(2026, 3, 11, 18).toISOString(),
    ]);
    const derived = deriveStreakFromProgress(progress);
    expect(derived.current).toBe(3);
    expect(derived.lastActiveDate).toBe('2026-03-11');
    expect(derived.activeDates).toEqual(['2026-03-09', '2026-03-10', '2026-03-11']);

    const dirty = normalizeStreak({ current: -4, longest: 'x', lastActiveDate: 'nope', activeDates: ['2026-03-10', 'bad', '2026-03-10'] });
    expect(dirty.current).toBe(0);
    expect(dirty.lastActiveDate).toBe('2026-03-10');
    expect(dirty.activeDates).toEqual(['2026-03-10']);
    expect(localDateKey(day(2026, 1, 5))).toBe('2026-01-05');
  });

  it('conserve une série de plus de 400 jours même si l’historique des dates est tronqué', () => {
    const stored = normalizeStreak({
      current: 450,
      longest: 500,
      lastActiveDate: '2026-12-23',
      activeDates: ['2026-12-22', '2026-12-23'],
    });
    expect(stored.current).toBe(450);
    expect(stored.longest).toBe(500);
    const prolonged = registerActivity(stored, day(2026, 12, 24));
    expect(prolonged.current).toBe(451);
    expect(prolonged.longest).toBe(500);
  });
});
