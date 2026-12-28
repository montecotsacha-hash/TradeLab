import { describe, expect, it } from 'vitest';
import { createDefaultData } from '../state/defaults';
import type { AppData } from '../types';
import { computeJournalStats } from './journal';
import { localDateKey, registerActivity, shiftDateKey } from './streak';

function makeData(overrides: Partial<AppData> = {}): AppData {
  const base = createDefaultData('2026-12-01T10:00:00.000Z');
  return { ...base, ...overrides };
}

describe('Statistiques du Journal', () => {
  const now = new Date(2026, 11, 28, 12, 0, 0);
  const today = localDateKey(now);
  const yesterday = shiftDateKey(today, -1);

  it('renvoie des chiffres vides cohérents sans aucune activité', () => {
    const stats = computeJournalStats(makeData(), now);
    expect(stats.completed).toBe(0);
    expect(stats.pct).toBe(0);
    expect(stats.averageScore).toBeNull();
    expect(stats.streak).toBe(0);
    expect(stats.activeDays).toBe(0);
    expect(stats.quizAttempts).toBe(0);
    expect(stats.coachQuestions).toBe(0);
    expect(stats.badgesEarned).toBe(0);
    expect(stats.week).toHaveLength(7);
    expect(stats.weekCount).toBe(0);
    expect(stats.recent).toEqual([]);
    expect(stats.week[6].today).toBe(true);
  });

  it('agrège les leçons, le score moyen, la série et les tentatives', () => {
    let streak = registerActivity(null, new Date(2026, 11, 27, 12, 0, 0));
    streak = registerActivity(streak, now);
    const data = makeData({
      lessonProgress: {
        'm1-l1': {
          id: 'm1-l1',
          lessonId: 'm1-l1',
          completed: true,
          progress: 100,
          score: 80,
          attempts: 1,
          completedAt: new Date(2026, 11, 27, 10, 0, 0).toISOString(),
          updatedAt: new Date(2026, 11, 27, 10, 0, 0).toISOString(),
        },
        'm1-l2': {
          id: 'm1-l2',
          lessonId: 'm1-l2',
          completed: true,
          progress: 100,
          score: 100,
          attempts: 2,
          completedAt: now.toISOString(),
          updatedAt: now.toISOString(),
        },
        'm1-l3': {
          id: 'm1-l3',
          lessonId: 'm1-l3',
          completed: false,
          progress: 50,
          score: null,
          attempts: 1,
          completedAt: null,
          updatedAt: now.toISOString(),
        },
      },
      streak,
      coachMessages: [
        {
          id: 'coach-1',
          role: 'user',
          content: 'Qu’est-ce qu’un stop-loss ?',
          createdAt: new Date(2026, 11, 28, 9, 0, 0).toISOString(),
          lessonId: null,
          entryId: null,
        },
        {
          id: 'coach-2',
          role: 'assistant',
          content: 'Un stop-loss est un ordre…',
          createdAt: new Date(2026, 11, 28, 9, 1, 0).toISOString(),
          lessonId: null,
          entryId: null,
        },
      ],
    });

    const stats = computeJournalStats(data, now);

    expect(stats.completed).toBe(2);
    expect(stats.pct).toBe(Math.round((2 / stats.total) * 100));
    expect(stats.averageScore).toBe(90);
    expect(stats.streak).toBe(2);
    expect(stats.longestStreak).toBe(2);
    expect(stats.activeToday).toBe(true);
    expect(stats.activeDays).toBe(2);
    expect(stats.quizAttempts).toBe(4);
    expect(stats.coachQuestions).toBe(1);
    expect(stats.weekCount).toBe(2);
    expect(stats.week[6]).toMatchObject({ key: today, count: 1, active: true, today: true });
    expect(stats.week[5]).toMatchObject({ key: yesterday, count: 1, active: true });
    expect(stats.week[0]).toMatchObject({ count: 0, active: false });

    // Activités les plus récentes d'abord, une seule entrée par leçon validée.
    expect(stats.recent).toHaveLength(4);
    expect(stats.recent[0]).toMatchObject({ kind: 'lesson-completed', lessonId: 'm1-l2' });
    expect(stats.recent[0].detail).toContain('100 %');
    const coachItem = stats.recent.find((item) => item.kind === 'coach');
    expect(coachItem?.detail).toBe('Qu’est-ce qu’un stop-loss ?');
    expect(stats.recent.map((item) => item.kind)).toContain('lesson-attempt');
    for (let i = 1; i < stats.recent.length; i += 1) {
      expect(Date.parse(stats.recent[i - 1].at)).toBeGreaterThanOrEqual(Date.parse(stats.recent[i].at));
    }
  });

  it('trie les activités par date décroissante et limite la liste', () => {
    const lessonProgress: AppData['lessonProgress'] = {};
    for (let i = 1; i <= 10; i += 1) {
      const id = `m1-l${i}`;
      lessonProgress[id] = {
        id,
        lessonId: id,
        completed: true,
        progress: 100,
        score: 75,
        attempts: 1,
        completedAt: new Date(2026, 11, 20 + i, 10, 0, 0).toISOString(),
        updatedAt: new Date(2026, 11, 20 + i, 10, 0, 0).toISOString(),
      };
    }
    const stats = computeJournalStats(makeData({ lessonProgress }), now);
    expect(stats.recent).toHaveLength(8);
    for (let i = 1; i < stats.recent.length; i += 1) {
      expect(Date.parse(stats.recent[i - 1].at)).toBeGreaterThanOrEqual(Date.parse(stats.recent[i].at));
    }
  });
});
