import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Target,
  X,
  XCircle,
} from 'lucide-react';
import type { Lesson } from '../types';
import { LESSONS, getModule, getLesson } from '../data/course';
import { useApp } from '../state/AppContext';
import { useUI } from '../state/UIContext';
import { parseDecimalInput } from '../domain/decimal';
import { formatNumberFr } from '../domain/format';
import { getNextLessonAfter } from '../domain/academy';
import { navigate, lessonRoute, coachRoute } from '../router';
import type { StreakAttemptOutcome } from '../domain/streak';
import { haptic } from '../services/native';
import { LessonIllustration } from '../components/LessonIllustration';
import { Mascot } from '../components/Mascot';
import { Button, Card, cx } from '../components/ui';

const PASS_THRESHOLD = 75;

type Step =
  | { kind: 'intro' }
  | { kind: 'section'; index: number }
  | { kind: 'example' }
  | { kind: 'exercise' }
  | { kind: 'quiz'; index: number }
  | { kind: 'summary' }
  | { kind: 'done' };

function buildSteps(lesson: Lesson): Step[] {
  return [
    { kind: 'intro' },
    ...lesson.sections.map((_, index) => ({ kind: 'section' as const, index })),
    { kind: 'example' },
    { kind: 'exercise' },
    ...lesson.quiz.map((_, index) => ({ kind: 'quiz' as const, index })),
    { kind: 'summary' },
    { kind: 'done' },
  ];
}

const PRAISE = ['Excellent !', 'Bravo !', 'Bien joué !', 'C’est exact !'];

export function LessonDetailPage({ lessonId }: { lessonId: string }) {
  const lesson = getLesson(lessonId);
  const { data, actions } = useApp();
  const { showToast } = useUI();

  const steps = useMemo(() => (lesson ? buildSteps(lesson) : []), [lesson]);
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [numericValue, setNumericValue] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [answerState, setAnswerState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [streakOutcome, setStreakOutcome] = useState<StreakAttemptOutcome | null>(null);
  const recordedRef = useRef(false);

  useEffect(() => {
    if (lesson) actions.touchLesson(lesson.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);

  const current: Step | null = steps[stepIndex] ?? null;
  const totalQuiz = lesson?.quiz.length ?? 0;
  const correctCount = lesson ? lesson.quiz.filter((question) => quizAnswers[question.id] === question.correctOptionId).length : 0;
  const score = totalQuiz > 0 ? Math.round((correctCount / totalQuiz) * 100) : 0;
  const passed = score >= PASS_THRESHOLD;
  const firstQuizIndex = useMemo(() => steps.findIndex((step) => step.kind === 'quiz'), [steps]);

  // Enregistre le score (et valide la leçon à partir de 75 %) à l'arrivée sur l'écran de fin.
  useEffect(() => {
    if (!lesson || current?.kind !== 'done' || recordedRef.current) return;
    recordedRef.current = true;
    const outcome = actions.recordQuizAttempt(lesson.id, score, passed);
    setStreakOutcome(passed ? outcome : null);
    haptic(passed ? 'milestone' : 'error');
    const streakText =
      passed && outcome.current > 0
        ? ` Série : ${outcome.current} jour${outcome.current > 1 ? 's' : ''}${outcome.firstToday ? ' (+1 aujourd’hui)' : ''}.`
        : '';
    showToast(
      passed
        ? `Leçon validée ! Score : ${score} %.${streakText} Progression enregistrée.`
        : `Score : ${score} %. Il faut au moins ${PASS_THRESHOLD} % pour valider la leçon.`,
      passed ? 'success' : 'info',
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.kind]);

  if (!lesson || !current) {
    return (
      <div className="page lesson-page">
        <Card variant="filled">
          <div className="empty-state">
            <span className="empty-state__icon" aria-hidden><BookOpen size={26} /></span>
            <div className="empty-state__body">
              <h3 className="empty-state__title">Leçon introuvable</h3>
              <p className="empty-state__desc">Cette leçon ne fait pas partie du parcours Academy.</p>
              <div className="empty-state__action">
                <Button variant="tonal" icon={ArrowLeft} onClick={() => navigate('/academy')}>Retour à Academy</Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const module = getModule(lesson.moduleId);
  const globalIndex = LESSONS.findIndex((item) => item.id === lesson.id);
  const previous = globalIndex > 0 ? LESSONS[globalIndex - 1] : null;
  const nextLesson = getNextLessonAfter(lesson.id);
  const reduced = typeof document !== 'undefined' && document.documentElement.dataset.motion === 'reduced';
  const progressPct = current.kind === 'done' ? 100 : Math.round((stepIndex / Math.max(1, steps.length - 1)) * 100);

  const goTo = (index: number) => {
    const target = Math.max(0, Math.min(steps.length - 1, index));
    // Quitter l'écran de fin (ex. « Revoir la leçon ») permet de réenregistrer la tentative suivante.
    if (target !== steps.length - 1) recordedRef.current = false;
    setStepIndex(target);
    setSelectedOption(null);
    setNumericValue('');
    setInputError(null);
    setAnswerState('idle');
    if (target !== steps.length - 1) setStreakOutcome(null);
  };
  const goNext = () => goTo(stepIndex + 1);

  const checkExercise = () => {
    const exercise = lesson.exercise;
    if (exercise.type === 'numeric') {
      const parsed = parseDecimalInput(numericValue);
      if (!parsed || !Number.isFinite(Number(parsed))) {
        setInputError('Saisissez un nombre valide (ex. : 150 ou 12,5).');
        return;
      }
      setInputError(null);
      const diff = Math.abs(Number(parsed) - exercise.answer);
      const ok = diff <= exercise.tolerance;
      setAnswerState(ok ? 'correct' : 'wrong');
      haptic(ok ? 'success' : 'error');
      return;
    }
    if (!selectedOption) return;
    const option = exercise.options.find((item) => item.id === selectedOption);
    const ok = Boolean(option?.correct);
    setAnswerState(ok ? 'correct' : 'wrong');
    haptic(ok ? 'success' : 'error');
  };

  const checkQuiz = (questionIndex: number) => {
    const question = lesson.quiz[questionIndex];
    if (!selectedOption) return;
    setQuizAnswers((previousAnswers) => ({ ...previousAnswers, [question.id]: selectedOption }));
    const ok = selectedOption === question.correctOptionId;
    setAnswerState(ok ? 'correct' : 'wrong');
    haptic(ok ? 'success' : 'error');
  };

  const retryQuiz = () => {
    setQuizAnswers({});
    setSelectedOption(null);
    setNumericValue('');
    setInputError(null);
    setAnswerState('idle');
    setStreakOutcome(null);
    recordedRef.current = false;
    setStepIndex(firstQuizIndex >= 0 ? firstQuizIndex : 0);
  };

  const validateCurrent = () => {
    if (current.kind === 'exercise') checkExercise();
    else if (current.kind === 'quiz') checkQuiz(current.index);
  };

  // ── Contenu de l'étape courante ────────────────────────────────────────────

  let stepContent: React.ReactNode = null;
  if (current.kind === 'intro') {
    stepContent = (
      <div className="duo-card duo-card--intro">
        <div className="duo-intro">
          <Mascot size={132} className="duo-intro__mascot" mood="happy" />
          <div className="duo-bubble">
            <p className="duo-kicker">Unité {module?.order} · Leçon {globalIndex + 1} sur {LESSONS.length}</p>
            <h1 className="duo-card__title duo-card__title--hero">{lesson.title}</h1>
            <p className="duo-intro__text">{lesson.intro}</p>
          </div>
        </div>
        <div className="duo-intro__meta">
          <span className="duo-pill"><Clock size={14} aria-hidden /> {lesson.durationMinutes} min</span>
          <span className="duo-pill"><HelpCircle size={14} aria-hidden /> {totalQuiz} question{totalQuiz > 1 ? 's' : ''}</span>
          <span className="duo-pill"><Target size={14} aria-hidden /> {PASS_THRESHOLD} % pour valider</span>
          {lesson.coachPrompt ? (
            <button type="button" className="duo-pill duo-pill--action" onClick={() => navigate(coachRoute(lesson.id))}>
              <Sparkles size={14} aria-hidden /> TradeCoach
            </button>
          ) : null}
        </div>
      </div>
    );
  } else if (current.kind === 'section') {
    const section = lesson.sections[current.index];
    stepContent = (
      <div className="duo-card">
        <p className="duo-kicker">Leçon · {current.index + 1}/{lesson.sections.length}</p>
        {section.title ? <h2 className="duo-card__title">{section.title}</h2> : null}
        <div className="duo-prose">
          {section.body.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        {section.bullets && section.bullets.length > 0 ? (
          <ul className="duo-bullets">
            {section.bullets.map((bullet, index) => (
              <li key={index}>
                <span className="duo-bullets__icon" aria-hidden><Check size={15} strokeWidth={3} /></span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {section.illustration ? <LessonIllustration kind={section.illustration} caption={section.illustrationCaption} /> : null}
      </div>
    );
  } else if (current.kind === 'example') {
    stepContent = (
      <div className="duo-card">
        <p className="duo-kicker">Exemple pratique</p>
        <h2 className="duo-card__title">{lesson.example.title}</h2>
        <div className="duo-prose">
          {lesson.example.body.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        <div className="duo-takeaway">
          <span className="duo-takeaway__icon" aria-hidden><Lightbulb size={20} /></span>
          <p><strong>À retenir :</strong> {lesson.example.takeaway}</p>
        </div>
      </div>
    );
  } else if (current.kind === 'exercise') {
    const exercise = lesson.exercise;
    stepContent = (
      <div className="duo-card duo-card--question">
        <div className="duo-qhead">
          <span className="duo-qicon" aria-hidden><Target size={22} /></span>
          <div>
            <p className="duo-kicker">Mini-exercice</p>
            <h2 className="duo-card__title">À toi de jouer</h2>
          </div>
        </div>
        <p className="duo-question">{exercise.prompt}</p>

        {exercise.type === 'numeric' ? (
          <form
            className="duo-numeric"
            onSubmit={(event) => {
              event.preventDefault();
              if (answerState === 'idle') validateCurrent();
            }}
          >
            <div
              className={cx(
                'duo-input-wrap',
                inputError && 'has-error',
                answerState === 'correct' && 'is-correct',
                answerState === 'wrong' && 'is-wrong',
              )}
            >
              <input
                className="duo-input"
                value={numericValue}
                onChange={(event) => {
                  setNumericValue(event.target.value);
                  setAnswerState('idle');
                  setInputError(null);
                }}
                inputMode="decimal"
                placeholder="Ta réponse…"
                aria-label="Ta réponse"
                autoComplete="off"
                disabled={answerState === 'correct'}
              />
              <span className="duo-input__unit">{exercise.unit}</span>
            </div>
            {inputError ? <p className="duo-input__error" role="alert">{inputError}</p> : null}
            {answerState === 'idle' ? (
              <details className="duo-hint">
                <summary><Lightbulb size={15} aria-hidden /> Voir un indice</summary>
                <p>{exercise.hint}</p>
              </details>
            ) : null}
          </form>
        ) : (
          <div className="duo-options" role="group" aria-label="Réponses possibles">
            {exercise.options.map((option, index) => {
              const isSelected = selectedOption === option.id;
              const showCorrect = answerState !== 'idle' && option.correct;
              const showWrong = answerState !== 'idle' && isSelected && !option.correct;
              return (
                <motion.button
                  key={option.id}
                  type="button"
                  className={cx(
                    'duo-option',
                    isSelected && answerState === 'idle' && 'is-selected',
                    showCorrect && 'is-correct',
                    showWrong && 'is-wrong',
                  )}
                  disabled={answerState !== 'idle'}
                  aria-pressed={isSelected}
                  whileTap={answerState === 'idle' ? { scale: 0.985, y: 3 } : undefined}
                  onClick={() => setSelectedOption(option.id)}
                >
                  <span className="duo-option__letter" aria-hidden>{String.fromCharCode(65 + index)}</span>
                  <span className="duo-option__text">{option.label}</span>
                  {showCorrect ? <CheckCircle2 size={22} className="duo-option__mark" aria-hidden /> : showWrong ? <XCircle size={22} className="duo-option__mark" aria-hidden /> : null}
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    );
  } else if (current.kind === 'quiz') {
    const question = lesson.quiz[current.index];
    stepContent = (
      <div className="duo-card duo-card--question">
        <div className="duo-qhead">
          <span className="duo-qicon duo-qicon--quiz" aria-hidden><HelpCircle size={22} /></span>
          <div>
            <p className="duo-kicker">Question {current.index + 1} sur {totalQuiz}</p>
            <h2 className="duo-card__title">Quiz de validation</h2>
          </div>
        </div>
        <p className="duo-question">{question.question}</p>
        <div className="duo-options" role="group" aria-label={`Question ${current.index + 1}`}>
          {question.options.map((option, index) => {
            const isSelected = selectedOption === option.id;
            const showCorrect = answerState !== 'idle' && option.id === question.correctOptionId;
            const showWrong = answerState !== 'idle' && isSelected && option.id !== question.correctOptionId;
            return (
              <motion.button
                key={option.id}
                type="button"
                className={cx(
                  'duo-option',
                  isSelected && answerState === 'idle' && 'is-selected',
                  showCorrect && 'is-correct',
                  showWrong && 'is-wrong',
                )}
                disabled={answerState !== 'idle'}
                aria-pressed={isSelected}
                whileTap={answerState === 'idle' ? { scale: 0.985, y: 3 } : undefined}
                onClick={() => setSelectedOption(option.id)}
              >
                <span className="duo-option__letter" aria-hidden>{String.fromCharCode(65 + index)}</span>
                <span className="duo-option__text">{option.label}</span>
                {showCorrect ? <CheckCircle2 size={22} className="duo-option__mark" aria-hidden /> : showWrong ? <XCircle size={22} className="duo-option__mark" aria-hidden /> : null}
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  } else if (current.kind === 'summary') {
    stepContent = (
      <div className="duo-card">
        <p className="duo-kicker">Récapitulatif</p>
        <h2 className="duo-card__title">Les points essentiels</h2>
        <ul className="duo-bullets">
          {lesson.summary.map((item, index) => (
            <li key={index}>
              <span className="duo-bullets__icon" aria-hidden><Check size={15} strokeWidth={3} /></span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <div className="duo-terms">
          <p className="eyebrow">Notions clés</p>
          <dl>
            {lesson.keyTerms.map((term) => (
              <div key={term.term}>
                <dt>{term.term}</dt>
                <dd>{term.definition}</dd>
              </div>
            ))}
          </dl>
        </div>
        <button type="button" className="duo-secondary duo-secondary--block" onClick={() => navigate(coachRoute(lesson.id))}>
          <Sparkles size={17} aria-hidden /> Reprendre cette leçon avec TradeCoach
        </button>
      </div>
    );
  } else {
    // Écran de fin
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference * (1 - Math.max(0, Math.min(100, score)) / 100);
    stepContent = (
      <div className="duo-done">
        {!reduced ? (
          <div className="duo-confetti" aria-hidden>
            {Array.from({ length: 28 }).map((_, index) => (
              <span
                key={index}
                className={`duo-confetti__piece duo-confetti__piece--${index % 5}`}
                style={{
                  left: `${(index * 37 + 9) % 100}%`,
                  animationDelay: `${(index % 9) * 0.11}s`,
                  animationDuration: `${2.1 + (index % 5) * 0.32}s`,
                }}
              />
            ))}
          </div>
        ) : null}
        <Mascot size={148} mood={passed ? 'cheer' : 'sad'} />
        <p className="duo-kicker">{passed ? 'Leçon terminée' : 'Presque terminé'}</p>
        <h2 className="duo-done__title">{passed ? 'Bravo, leçon validée !' : 'Encore un petit effort'}</h2>
        {passed && streakOutcome && streakOutcome.current > 0 ? (
          <div className={cx('duo-streak-badge', streakOutcome.firstToday && 'is-new')}>
            <Flame size={18} fill="currentColor" aria-hidden />
            <span>
              Série : <strong className="num">{streakOutcome.current} jour{streakOutcome.current > 1 ? 's' : ''}</strong>
              {streakOutcome.firstToday ? ' · +1 aujourd’hui' : ' · déjà comptée aujourd’hui'}
            </span>
          </div>
        ) : null}
        <div className="duo-score-ring">
          <svg viewBox="0 0 124 124" width="148" height="148" aria-hidden>
            <circle cx="62" cy="62" r={radius} fill="none" stroke="var(--md-outline-variant)" strokeWidth="10" opacity="0.55" />
            <motion.circle
              cx="62"
              cy="62"
              r={radius}
              fill="none"
              stroke={passed ? 'var(--positive)' : 'var(--negative)'}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              transform="rotate(-90 62 62)"
              initial={{ strokeDashoffset: reduced ? offset : circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.05, ease: [0.2, 0, 0, 1], delay: 0.15 }}
            />
          </svg>
          <div className="duo-score-ring__value">
            <strong className="num">{score} %</strong>
            <span>{correctCount} / {totalQuiz} au quiz</span>
          </div>
        </div>
        <p className="duo-done__text">
          {passed
            ? 'Ton score et ta progression sont enregistrés sur cet appareil. Enchaîne avec la suite du parcours !'
            : `Il faut au moins ${PASS_THRESHOLD} % pour valider la leçon. Relis les points essentiels puis retente le quiz : chaque tentative est enregistrée sans effacer ton meilleur score.`}
        </p>
        <div className="duo-done__actions">
          {passed ? (
            nextLesson ? (
              <button type="button" className="duo-cta duo-cta--wide" onClick={() => navigate(lessonRoute(nextLesson.id))}>
                Leçon suivante <ArrowRight size={20} aria-hidden />
              </button>
            ) : (
              <button type="button" className="duo-cta duo-cta--wide" onClick={() => navigate('/academy')}>
                <GraduationCap size={20} aria-hidden /> Retour à Academy
              </button>
            )
          ) : (
            <button type="button" className="duo-cta duo-cta--wide" onClick={retryQuiz}>
              <RotateCcw size={19} aria-hidden /> Réessayer le quiz
            </button>
          )}
          {passed ? (
            <button type="button" className="duo-secondary duo-secondary--block" onClick={retryQuiz}>
              <RotateCcw size={16} aria-hidden /> Refaire le quiz
            </button>
          ) : (
            <button type="button" className="duo-secondary duo-secondary--block" onClick={() => goTo(0)}>
              <BookOpen size={16} aria-hidden /> Revoir la leçon
            </button>
          )}
          <div className="duo-done__links">
            {previous ? (
              <button type="button" className="duo-link" onClick={() => navigate(lessonRoute(previous.id))}>
                <ArrowLeft size={14} aria-hidden /> Leçon précédente
              </button>
            ) : null}
            <button type="button" className="duo-link" onClick={() => navigate('/academy')}>Retour à Academy</button>
          </div>
        </div>
      </div>
    );
  }

  // ── Bandeau de correction immédiate ────────────────────────────────────────

  let feedback: { title: string; explanation: string; answer?: string } | null = null;
  if (answerState !== 'idle' && current.kind === 'exercise') {
    const exercise = lesson.exercise;
    const ok = answerState === 'correct';
    let answer: string | undefined;
    if (!ok) {
      if (exercise.type === 'numeric') {
        answer = `Réponse attendue : ${formatNumberFr(exercise.answer, 2).replace(/,00$/, '')} ${exercise.unit}`;
      } else {
        const correctOption = exercise.options.find((option) => option.correct);
        if (correctOption) answer = `Bonne réponse : ${correctOption.label}`;
      }
    } else if (exercise.type === 'choice') {
      const chosen = exercise.options.find((option) => option.id === selectedOption);
      if (chosen?.feedback) answer = chosen.feedback;
    }
    feedback = {
      title: ok ? PRAISE[stepIndex % PRAISE.length] : 'Presque !',
      explanation: exercise.explanation,
      answer,
    };
  } else if (answerState !== 'idle' && current.kind === 'quiz') {
    const question = lesson.quiz[current.index];
    const ok = answerState === 'correct';
    const correctOption = question.options.find((option) => option.id === question.correctOptionId);
    feedback = {
      title: ok ? PRAISE[current.index % PRAISE.length] : 'Pas tout à fait…',
      explanation: question.explanation,
      answer: ok ? undefined : `Bonne réponse : ${correctOption?.label ?? ''}`,
    };
  }

  const isQuestion = current.kind === 'exercise' || current.kind === 'quiz';
  const canCheck =
    current.kind === 'exercise'
      ? lesson.exercise.type === 'numeric'
        ? numericValue.trim() !== ''
        : selectedOption !== null
      : current.kind === 'quiz'
        ? selectedOption !== null
        : true;

  let primaryLabel = 'Continuer';
  if (current.kind === 'intro') primaryLabel = 'C’est parti';
  else if (current.kind === 'summary') primaryLabel = 'Terminer la leçon';
  else if (current.kind === 'quiz' && current.index === totalQuiz - 1 && answerState !== 'idle') primaryLabel = 'Voir mon résultat';

  return (
    <div className="duo-player">
      <header className="duo-player__head">
        <button type="button" className="duo-close" onClick={() => navigate('/academy')} aria-label="Quitter la leçon">
          <X size={22} aria-hidden />
        </button>
        <div
          className="duo-player__progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPct}
          aria-label="Progression de la leçon"
        >
          <motion.span
            className="duo-player__bar"
            animate={{ width: `${Math.max(progressPct, 3)}%` }}
            transition={{ type: 'spring', stiffness: 190, damping: 26 }}
          />
        </div>
        <span className="duo-player__count num">{Math.min(stepIndex + 1, steps.length)}/{steps.length}</span>
      </header>

      <div className="duo-player__stage">
        <motion.div
          key={`${lesson.id}-${stepIndex}`}
          className="duo-player__step"
          initial={{ opacity: 0, x: 34 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }}
        >
          {stepContent}
        </motion.div>
      </div>

      {current.kind !== 'done' ? (
        <footer className="duo-footer">
          {feedback ? (
              <motion.div
                key={`feedback-${stepIndex}`}
                className={cx('duo-feedback', answerState === 'correct' ? 'is-correct' : 'is-wrong')}
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              >
                <span className="duo-feedback__icon" aria-hidden>
                  {answerState === 'correct' ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
                </span>
                <div className="duo-feedback__body">
                  <strong>{feedback.title}</strong>
                  {feedback.answer ? <p className="duo-feedback__answer">{feedback.answer}</p> : null}
                  <p>{feedback.explanation}</p>
                  {current.kind === 'exercise' && answerState === 'wrong' ? (
                    <button
                      type="button"
                      className="duo-feedback__retry"
                      onClick={() => {
                        setAnswerState('idle');
                        setSelectedOption(null);
                        setNumericValue('');
                        setInputError(null);
                      }}
                    >
                      <RotateCcw size={14} aria-hidden /> Réessayer
                    </button>
                  ) : null}
                </div>
              </motion.div>
            ) : null}

          <div className="duo-footer__actions">
            {isQuestion && answerState === 'idle' ? (
              <button type="button" className="duo-cta duo-cta--wide" disabled={!canCheck} onClick={validateCurrent}>
                Vérifier
              </button>
            ) : (
              <button type="button" className="duo-cta duo-cta--wide" onClick={goNext}>
                {primaryLabel} <ArrowRight size={20} aria-hidden />
              </button>
            )}
          </div>
        </footer>
      ) : null}
    </div>
  );
}
