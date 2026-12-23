import type { KeyTerm, Lesson, LessonExercise, LessonSection, QuizQuestion } from '../../types';

export interface CompactLessonSpec {
  id: string;
  moduleId: string;
  title: string;
  shortDescription: string;
  intro: string;
  sections: LessonSection[];
  example: { title: string; body: string[]; takeaway: string };
  exercise: LessonExercise;
  quiz: QuizQuestion[];
  summary: string[];
  keyTerms: KeyTerm[];
  durationMinutes?: number;
  coachPrompt?: string;
}

/** Assemble une leçon compacte avec les valeurs par défaut du parcours. */
export function lesson(spec: CompactLessonSpec): Lesson {
  return {
    durationMinutes: 5,
    coachPrompt: `Explique-moi : ${spec.title}`,
    ...spec,
    // Chaque question reçoit un identifiant stable et unique dans la leçon.
    quiz: spec.quiz.map((question, index) => ({
      ...question,
      id: question.id || `${spec.id}-q${index + 1}`,
    })),
  };
}

/** Question à 3 options ; la bonne réponse est placée à l'index fourni (B par défaut). */
export function q(
  question: string,
  correct: string,
  wrongA: string,
  wrongB: string,
  explanation: string,
  correctIndex = 1,
): QuizQuestion {
  const labels = [wrongA, wrongB];
  const index = Math.max(0, Math.min(2, correctIndex));
  labels.splice(index, 0, correct);
  const ids = ['a', 'b', 'c'];
  return {
    id: '',
    question,
    options: ids.map((id, i) => ({ id, label: labels[i] })),
    correctOptionId: ids[index],
    explanation,
  };
}

/** Mini-exercice à choix multiples avec correction immédiate. */
export function ex(
  prompt: string,
  correct: string,
  wrongA: string,
  wrongB: string,
  explanation: string,
  correctFeedback = 'Exact : tu as identifié la bonne réponse.',
  correctIndex = 1,
): LessonExercise {
  const labels = [wrongA, wrongB];
  const index = Math.max(0, Math.min(2, correctIndex));
  labels.splice(index, 0, correct);
  const ids = ['a', 'b', 'c'];
  return {
    type: 'choice',
    prompt,
    options: ids.map((id, i) => ({
      id,
      label: labels[i],
      correct: i === index,
      feedback: i === index ? correctFeedback : 'Ce n’est pas la bonne réponse. Lis l’explication ci-dessous.',
    })),
    explanation,
  };
}

/** Mini-exercice numérique (arrondi accepté selon la tolérance). */
export function num(
  prompt: string,
  unit: string,
  answer: number,
  hint: string,
  explanation: string,
  tolerance = 0.02,
): LessonExercise {
  return { type: 'numeric', prompt, unit, answer, tolerance, hint, explanation };
}
