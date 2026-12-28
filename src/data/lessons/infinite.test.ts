import { describe, expect, it } from 'vitest';
import { INFINITE_LESSON_COUNT, TOTAL_AVAILABLE_LESSONS, TOTAL_LESSONS } from '../courseMeta';
import { getGlossaryTermByName } from '../glossary';
import {
  INFINITE_MODULE,
  INFINITE_MODULE_ID,
  buildInfiniteLesson,
  getInfiniteLessonMeta,
  getInfiniteLessonsMeta,
  infiniteLessonId,
  isInfiniteLessonId,
  parseInfiniteLessonId,
} from './infinite';
import { LESSONS, getLesson, getModule } from '../course';

describe('Entraînement illimité — générateur de leçons', () => {
  it('propose au moins 1000 leçons générées en plus du parcours guidé', () => {
    expect(INFINITE_LESSON_COUNT).toBeGreaterThanOrEqual(1000);
    expect(TOTAL_AVAILABLE_LESSONS).toBe(TOTAL_LESSONS + INFINITE_LESSON_COUNT);
    expect(TOTAL_AVAILABLE_LESSONS).toBeGreaterThanOrEqual(1150);
  });

  it('gère des identifiants stables et sans limite haute', () => {
    expect(infiniteLessonId(1)).toBe('inf-0001');
    expect(infiniteLessonId(42)).toBe('inf-0042');
    expect(infiniteLessonId(1000)).toBe('inf-1000');
    expect(infiniteLessonId(123456)).toBe('inf-123456');
    expect(parseInfiniteLessonId('inf-0001')).toBe(1);
    expect(parseInfiniteLessonId('inf-1000')).toBe(1000);
    expect(parseInfiniteLessonId('inf-123456')).toBe(123456);
    expect(parseInfiniteLessonId('inf-0')).toBeNull();
    expect(parseInfiniteLessonId('m1-l1')).toBeNull();
    expect(parseInfiniteLessonId('inf-abc')).toBeNull();
    expect(isInfiniteLessonId('inf-7')).toBe(true);
    expect(isInfiniteLessonId('m1-l1')).toBe(false);
  });

  it('produit les 1000 premières leçons complètes, uniques et valides', () => {
    const ids = new Set<string>();
    const titles = new Set<string>();
    const intros = new Set<string>();

    for (let ordinal = 1; ordinal <= 1000; ordinal += 1) {
      const lesson = buildInfiniteLesson(ordinal);
      expect(lesson.id).toBe(infiniteLessonId(ordinal));
      expect(isInfiniteLessonId(lesson.id)).toBe(true);
      expect(lesson.moduleId).toBe(INFINITE_MODULE_ID);
      expect(lesson.title.length).toBeGreaterThanOrEqual(8);
      expect(lesson.shortDescription.length).toBeGreaterThan(20);
      expect(lesson.intro.length).toBeGreaterThan(40);
      expect(lesson.durationMinutes).toBeGreaterThanOrEqual(3);
      expect(lesson.sections.length).toBeGreaterThanOrEqual(2);
      for (const section of lesson.sections) {
        expect(section.body.length).toBeGreaterThan(0);
        expect(section.body.every((paragraph) => paragraph.length > 15)).toBe(true);
      }
      expect(lesson.example.body.length).toBeGreaterThan(0);
      expect(lesson.example.takeaway.length).toBeGreaterThan(15);
      expect(lesson.quiz.length).toBeGreaterThanOrEqual(4);
      expect(new Set(lesson.quiz.map((question) => question.id)).size).toBe(lesson.quiz.length);
      for (const question of lesson.quiz) {
        expect(question.options).toHaveLength(3);
        expect(new Set(question.options.map((option) => option.label)).size).toBe(3);
        expect(question.options.some((option) => option.id === question.correctOptionId)).toBe(true);
        expect(question.explanation.length).toBeGreaterThan(15);
      }
      if (lesson.exercise.type === 'numeric') {
        expect(Number.isFinite(lesson.exercise.answer)).toBe(true);
        expect(lesson.exercise.tolerance).toBeGreaterThan(0);
        expect(lesson.exercise.unit.length).toBeGreaterThan(0);
      } else {
        expect(lesson.exercise.options.some((option) => option.correct)).toBe(true);
        expect(new Set(lesson.exercise.options.map((option) => option.label)).size).toBe(3);
      }
      expect(lesson.summary.length).toBeGreaterThanOrEqual(2);
      expect(lesson.keyTerms.length).toBeGreaterThanOrEqual(2);
      for (const keyTerm of lesson.keyTerms) {
        expect(keyTerm.term.length).toBeGreaterThan(1);
        expect(keyTerm.definition.length).toBeGreaterThan(15);
      }
      // Le terme secondaire est toujours relié au glossaire.
      expect(getGlossaryTermByName(lesson.keyTerms[1].term)).toBeDefined();
      expect(lesson.coachPrompt).toContain(lesson.title);
      // Aucune chaîne de gabarit non interpolée ne doit fuiter dans le texte affiché.
      expect(JSON.stringify(lesson)).not.toContain('${');

      ids.add(lesson.id);
      titles.add(lesson.title);
      intros.add(lesson.intro);
    }

    expect(ids.size).toBe(1000);
    // Tous les titres sont distincts sur les 1000 premières leçons.
    expect(titles.size).toBe(1000);
    // Les notions se répètent sous différents angles, mais chaque leçon garde une intro propre.
    expect(intros.size).toBeGreaterThanOrEqual(400);
  });

  it('reste déterministe et continue au-delà de 1000 sans jamais s’arrêter', () => {
    const a = buildInfiniteLesson(42);
    const b = buildInfiniteLesson(42);
    expect(a).toEqual(b);
    expect(getInfiniteLessonMeta(42)).toMatchObject({
      id: a.id,
      moduleId: a.moduleId,
      title: a.title,
      shortDescription: a.shortDescription,
      durationMinutes: a.durationMinutes,
    });

    const far = buildInfiniteLesson(2500);
    expect(far.id).toBe('inf-2500');
    expect(isInfiniteLessonId(far.id)).toBe(true);
    expect(far.title.length).toBeGreaterThan(10);
    expect(far.quiz).toHaveLength(4);
    expect(buildInfiniteLesson(2500)).toEqual(far);
  });

  it('mélange ateliers chiffrés et leçons de notions, sans collision avec le parcours guidé', () => {
    const sample = Array.from({ length: 20 }, (_, index) => buildInfiniteLesson(index + 1));
    const numericCount = sample.filter((lesson) => lesson.exercise.type === 'numeric').length;
    expect(numericCount).toBe(12);
    expect(sample.filter((lesson) => lesson.exercise.type === 'choice')).toHaveLength(8);
    const curatedIds = new Set(LESSONS.map((lesson) => lesson.id));
    for (const lesson of sample) expect(curatedIds.has(lesson.id)).toBe(false);
  });

  it('garde les exemples cohérents avec les valeurs générées de chaque leçon', () => {
    // Rendement du dividende (template 11) : l’exemple reprend le prix et le dividende du titre.
    for (let ordinal = 11; ordinal <= 1000; ordinal += 20) {
      const lesson = buildInfiniteLesson(ordinal);
      const match = lesson.title.match(/action à (.+?) €, dividende (.+?) €/);
      expect(match).not.toBeNull();
      expect(lesson.example.title).toBe(`Exemple : action à ${match![1]} €, dividende de ${match![2]} €`);
      expect(lesson.example.body[0]).toContain(`${match![2]} ÷ ${match![1]} × 100`);
    }
    // Effet de levier (template 9) : l’exemple reprend le levier et la baisse du titre.
    for (let ordinal = 9; ordinal <= 1000; ordinal += 20) {
      const lesson = buildInfiniteLesson(ordinal);
      const match = lesson.title.match(/levier (\d+)×, baisse de (.+?) %/);
      expect(match).not.toBeNull();
      expect(lesson.example.title).toBe(`Exemple : levier ${match![1]} et baisse de ${match![2]} %`);
      expect(lesson.example.body[0]).toContain(`${match![1]} × ${match![2]}`);
    }
    // Croissance composée (template 5) : le QCM sur la durée doublée reste vrai pour tous les paramètres.
    for (let ordinal = 5; ordinal <= 1000; ordinal += 20) {
      const lesson = buildInfiniteLesson(ordinal);
      const question = lesson.quiz.find((item) => item.question.includes('doubler la durée'));
      expect(question).toBeDefined();
      const correct = question!.options.find((option) => option.id === question!.correctOptionId);
      expect(correct?.label).toBe('multiplie le capital final par (1 + taux ÷ 100)^années');
    }
  });

  it('expose les métadonnées par lots et résout les leçons générées', () => {
    const metas = getInfiniteLessonsMeta(24);
    expect(metas).toHaveLength(24);
    expect(metas[0]).toMatchObject({ id: 'inf-0001', moduleId: INFINITE_MODULE_ID });
    expect(getInfiniteLessonsMeta(0)).toEqual([]);

    const generated = getLesson('inf-0042');
    expect(generated?.id).toBe('inf-0042');
    expect(generated?.title).toBe(getInfiniteLessonMeta(42).title);
    expect(getLesson('inconnue')).toBeUndefined();
    expect(getModule(INFINITE_MODULE_ID)).toEqual(INFINITE_MODULE);
    expect(getModule(INFINITE_MODULE_ID)?.order).toBe(31);
  });
});
