import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  MessageCircle,
  RotateCcw,
  Sparkles,
  Target,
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
import { LessonIllustration } from '../components/LessonIllustration';
import { Button, Callout, Card, Progress, TextField, cx } from '../components/ui';

const PASS_THRESHOLD = 75;

function ExerciseBlock({ lesson }: { lesson: Lesson }) {
  const exercise = lesson.exercise;
  const [value, setValue] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);

  const reset = () => {
    setValue('');
    setSelected(null);
    setResult(null);
    setInputError(null);
  };

  const checkNumeric = () => {
    if (exercise.type !== 'numeric') return;
    const parsed = parseDecimalInput(value);
    if (!parsed || !parsed.isFinite()) {
      setInputError('Saisissez un nombre valide (ex. : 150 ou 12,5).');
      return;
    }
    setInputError(null);
    const diff = Math.abs(Number(parsed) - exercise.answer);
    setResult(diff <= exercise.tolerance ? 'correct' : 'wrong');
  };

  const checkChoice = () => {
    if (exercise.type !== 'choice' || !selected) return;
    const option = exercise.options.find((item) => item.id === selected);
    setResult(option?.correct ? 'correct' : 'wrong');
  };

  const optionFeedback = exercise.type === 'choice' && result !== null && selected
    ? exercise.options.find((item) => item.id === selected)
    : null;

  return (
    <Card variant="outlined" className="exercise-card">
      <div className="exercise-card__head">
        <span className="exercise-card__icon" aria-hidden><Target size={20} /></span>
        <div>
          <p className="eyebrow">Mini-exercice</p>
          <h2 className="card-title">À vous de jouer</h2>
        </div>
      </div>
      <p className="exercise-card__prompt">{exercise.prompt}</p>

      {exercise.type === 'numeric' ? (
        <div className="exercise-card__numeric">
          <TextField
            label="Votre réponse"
            value={value}
            onValueChange={(next) => {
              setValue(next);
              setResult(null);
              setInputError(null);
            }}
            inputMode="decimal"
            placeholder="Votre calcul…"
            suffix={<span className="field__unit">{exercise.unit}</span>}
            error={inputError}
            disabled={result === 'correct'}
          />
          {result === null ? (
            <Button variant="filled" onClick={checkNumeric} disabled={value.trim() === ''}>
              Vérifier ma réponse
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="choice-list" role="group" aria-label="Réponses possibles">
          {exercise.options.map((option, index) => {
            const isSelected = selected === option.id;
            const showCorrect = result !== null && option.correct;
            const showWrong = result !== null && isSelected && !option.correct;
            return (
              <button
                key={option.id}
                type="button"
                className={cx('choice-option', isSelected && 'is-selected', showCorrect && 'is-correct', showWrong && 'is-wrong')}
                disabled={result !== null}
                aria-pressed={isSelected}
                onClick={() => {
                  setSelected(option.id);
                  setResult(null);
                }}
              >
                <span className="choice-option__letter" aria-hidden>{String.fromCharCode(65 + index)}</span>
                <span>{option.label}</span>
                {showCorrect ? <CheckCircle2 size={18} className="choice-option__mark" aria-hidden /> : showWrong ? <XCircle size={18} className="choice-option__mark" aria-hidden /> : null}
              </button>
            );
          })}
          {result === null ? (
            <Button variant="filled" onClick={checkChoice} disabled={!selected}>
              Valider ma réponse
            </Button>
          ) : null}
        </div>
      )}

      {result === null && exercise.type === 'numeric' ? (
        <details className="exercise-card__hint">
          <summary><Lightbulb size={15} aria-hidden /> Voir un indice</summary>
          <p>{exercise.hint}</p>
        </details>
      ) : null}

      {result !== null ? (
        <div className={cx('exercise-result', result === 'correct' ? 'exercise-result--ok' : 'exercise-result--ko')} role="status">
          <div className="exercise-result__head">
            {result === 'correct' ? <CheckCircle2 size={20} aria-hidden /> : <XCircle size={20} aria-hidden />}
            <strong>{result === 'correct' ? 'Bonne réponse !' : 'Pas tout à fait…'}</strong>
          </div>
          {exercise.type === 'choice' && optionFeedback && (result === 'correct' || optionFeedback.feedback) ? (
            <p>{result === 'correct' ? optionFeedback.feedback || exercise.explanation : optionFeedback.feedback || exercise.explanation}</p>
          ) : null}
          <p>{exercise.explanation}</p>
          {exercise.type === 'numeric' ? (
            <p className="small muted">Réponse attendue : {formatNumberFr(exercise.answer, 2).replace(/,00$/, '')} {exercise.unit} (tolérance ± {exercise.tolerance}).</p>
          ) : null}
          <Button variant="tonal" size="sm" icon={RotateCcw} onClick={reset}>
            Réessayer l’exercice
          </Button>
        </div>
      ) : null}
    </Card>
  );
}

function QuizBlock({ lesson }: { lesson: Lesson }) {
  const { data, actions } = useApp();
  const { showToast } = useUI();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const record = data.lessonProgress[lesson.id];
  const nextLesson = getNextLessonAfter(lesson.id);

  const total = lesson.quiz.length;
  const answeredCount = lesson.quiz.filter((question) => Boolean(answers[question.id])).length;
  const correctCount = lesson.quiz.filter((question) => answers[question.id] === question.correctOptionId).length;
  const score = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const passed = score >= PASS_THRESHOLD;

  const submit = () => {
    if (answeredCount < total) return;
    actions.recordQuizAttempt(lesson.id, score, passed);
    setSubmitted(true);
    showToast(
      passed
        ? `Leçon validée ! Score : ${score} %. Progression enregistrée.`
        : `Score : ${score} %. Il faut au moins ${PASS_THRESHOLD} % pour valider la leçon.`,
      passed ? 'success' : 'info',
    );
  };

  const retry = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <Card variant="filled" className="quiz-card" id="quiz">
      <div className="quiz-card__head">
        <span className="quiz-card__icon" aria-hidden><HelpCircle size={20} /></span>
        <div>
          <p className="eyebrow">Quiz de validation</p>
          <h2 className="card-title">Vérifiez vos acquis</h2>
          <p className="muted small">{total} question{total > 1 ? 's' : ''} · il faut au moins {PASS_THRESHOLD} % de bonnes réponses pour terminer la leçon. Plusieurs tentatives sont possibles.</p>
        </div>
        {record?.completed ? <span className="tag tag--simulable"><CheckCircle2 size={13} aria-hidden /> Déjà validée{record.score !== null ? ` · ${record.score} %` : ''}</span> : null}
      </div>

      <ol className="quiz-list">
        {lesson.quiz.map((question, qIndex) => {
          const selected = answers[question.id];
          return (
            <li key={question.id} className="quiz-question">
              <p className="quiz-question__text">
                <span className="quiz-question__num num">{qIndex + 1}.</span> {question.question}
              </p>
              <div className="choice-list" role="group" aria-label={`Question ${qIndex + 1}`}>
                {question.options.map((option, oIndex) => {
                  const isSelected = selected === option.id;
                  const isCorrect = option.id === question.correctOptionId;
                  const showCorrect = submitted && isCorrect;
                  const showWrong = submitted && isSelected && !isCorrect;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      className={cx('choice-option', !submitted && isSelected && 'is-selected', showCorrect && 'is-correct', showWrong && 'is-wrong')}
                      aria-pressed={isSelected}
                      disabled={submitted}
                      onClick={() => setAnswers((previous) => ({ ...previous, [question.id]: option.id }))}
                    >
                      <span className="choice-option__letter" aria-hidden>{String.fromCharCode(65 + oIndex)}</span>
                      <span>{option.label}</span>
                      {showCorrect ? <CheckCircle2 size={18} className="choice-option__mark" aria-hidden /> : showWrong ? <XCircle size={18} className="choice-option__mark" aria-hidden /> : null}
                    </button>
                  );
                })}
              </div>
              {submitted ? (
                <div className={cx('quiz-feedback', selected === question.correctOptionId ? 'quiz-feedback--ok' : 'quiz-feedback--ko')}>
                  <strong>{selected === question.correctOptionId ? 'Correct.' : 'Réponse incorrecte.'}</strong> {question.explanation}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      {!submitted ? (
        <div className="quiz-card__actions">
          <span className="muted small num">{answeredCount} / {total} question{total > 1 ? 's' : ''} répondue{answeredCount > 1 ? 's' : ''}</span>
          <Button variant="filled" icon={CheckCircle2} disabled={answeredCount < total} onClick={submit}>
            Valider le quiz
          </Button>
        </div>
      ) : (
        <div className={cx('quiz-result', passed ? 'quiz-result--ok' : 'quiz-result--ko')} role="status">
          <div className="quiz-result__score">
            <span className="quiz-result__value num">{score} %</span>
            <span className="muted small">{correctCount} / {total} bonnes réponses</span>
          </div>
          <div className="quiz-result__text">
            <strong>{passed ? 'Leçon terminée, félicitations !' : `Presque ! Il faut ${PASS_THRESHOLD} % pour valider.`}</strong>
            <p>
              {passed
                ? 'Votre progression et votre meilleur score sont enregistrés localement. Vous pouvez continuer vers la leçon suivante ou revoir les explications.'
                : 'Relisez les explications ci-dessus, puis retentez le quiz. Chaque tentative est enregistrée sans effacer votre meilleur score.'}
            </p>
            <div className="quiz-result__actions">
              {passed && nextLesson ? (
                <Button variant="filled" trailingIcon={ArrowRight} onClick={() => navigate(lessonRoute(nextLesson.id))}>
                  Leçon suivante
                </Button>
              ) : null}
              {passed && !nextLesson ? (
                <Button variant="filled" icon={GraduationCap} onClick={() => navigate('/academy')}>
                  Retour à Academy
                </Button>
              ) : null}
              <Button variant={passed ? 'tonal' : 'filled'} icon={RotateCcw} onClick={retry}>
                {passed ? 'Refaire le quiz' : 'Réessayer le quiz'}
              </Button>
              {passed ? (
                <Button variant="text" onClick={() => navigate('/academy')}>Retour à Academy</Button>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

export function LessonDetailPage({ lessonId }: { lessonId: string }) {
  const lesson = getLesson(lessonId);
  const { data, actions } = useApp();

  useEffect(() => {
    if (lesson) actions.touchLesson(lesson.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);

  if (!lesson) {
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
  const index = LESSONS.findIndex((item) => item.id === lesson.id);
  const previous = index > 0 ? LESSONS[index - 1] : null;
  const next = index < LESSONS.length - 1 ? LESSONS[index + 1] : null;
  const record = data.lessonProgress[lesson.id];
  const completed = Boolean(record?.completed);
  const progressPct = completed ? 100 : record?.progress ?? 0;

  return (
    <div className="page lesson-page">
      <div className="asset-topline">
        <Button variant="text" size="sm" icon={ArrowLeft} onClick={() => navigate('/academy')}>
          Retour à Academy
        </Button>
      </div>

      {/* En-tête de leçon */}
      <Card variant="tonal" className="lesson-hero">
        <div className="lesson-hero__main">
          <div>
            <div className="lesson-hero__tags">
              <span className="tag tag--neutral">Module {module?.order} · {module?.shortTitle}</span>
              <span className="tag tag--neutral"><Clock size={12} aria-hidden /> {lesson.durationMinutes} min</span>
              <span className="tag tag--neutral">Leçon {index + 1} sur {LESSONS.length}</span>
              {completed ? <span className="tag tag--simulable"><CheckCircle2 size={12} aria-hidden /> Terminée</span> : null}
            </div>
            <h1 className="lesson-hero__title">{lesson.title}</h1>
            <p className="lesson-hero__desc">{lesson.shortDescription}</p>
          </div>
          <span className="lesson-hero__icon" aria-hidden><BookOpen size={28} /></span>
        </div>
        <div className="lesson-hero__progress">
          <div className="row between small">
            <span className="muted">Progression de la leçon</span>
            <span className="num">{progressPct} %</span>
          </div>
          <Progress value={progressPct} label="Progression de la leçon" />
        </div>
      </Card>

      <div className="lesson-layout">
        <main className="lesson-main">
          {/* Introduction */}
          <Card variant="filled" className="lesson-intro">
            <p className="eyebrow">Introduction</p>
            <p className="lesson-intro__text">{lesson.intro}</p>
          </Card>

          {/* Sections illustrées */}
          {lesson.sections.map((section, sectionIndex) => (
            <article key={sectionIndex} className="lesson-section">
              {section.title ? <h2 className="lesson-section__title">{section.title}</h2> : null}
              {section.body.map((paragraph, pIndex) => (
                <p key={pIndex} className="lesson-section__p">{paragraph}</p>
              ))}
              {section.bullets && section.bullets.length > 0 ? (
                <ul className="lesson-section__bullets">
                  {section.bullets.map((bullet, bIndex) => (
                    <li key={bIndex}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
              {section.illustration ? <LessonIllustration kind={section.illustration} caption={section.illustrationCaption} /> : null}
            </article>
          ))}

          {/* Exemple pratique */}
          <Card variant="tonal" className="lesson-example">
            <p className="eyebrow">Exemple pratique</p>
            <h2 className="card-title">{lesson.example.title}</h2>
            {lesson.example.body.map((paragraph, pIndex) => (
              <p key={pIndex} className="lesson-example__p">{paragraph}</p>
            ))}
            <div className="lesson-example__takeaway">
              <Lightbulb size={18} aria-hidden />
              <p><strong>À retenir :</strong> {lesson.example.takeaway}</p>
            </div>
          </Card>

          {/* Mini-exercice */}
          <ExerciseBlock key={`exercise-${lesson.id}`} lesson={lesson} />

          {/* Quiz */}
          <QuizBlock key={`quiz-${lesson.id}`} lesson={lesson} />

          {/* Récapitulatif */}
          <Card variant="filled" className="lesson-summary">
            <p className="eyebrow">Récapitulatif</p>
            <h2 className="card-title">Les points essentiels</h2>
            <ul className="lesson-summary__list">
              {lesson.summary.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <CheckCircle2 size={18} aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="lesson-summary__actions">
              <Button variant="tonal" icon={Sparkles} onClick={() => navigate(coachRoute(lesson.id))}>
                Reprendre cette leçon avec TradeCoach
              </Button>
            </div>
          </Card>

          {/* Navigation entre leçons */}
          <nav className="lesson-nav" aria-label="Navigation entre les leçons">
            {previous ? (
              <button type="button" className="lesson-nav__btn" onClick={() => navigate(lessonRoute(previous.id))}>
                <span className="muted small"><ArrowLeft size={14} aria-hidden /> Leçon précédente</span>
                <strong>{previous.title}</strong>
              </button>
            ) : (
              <span />
            )}
            {next ? (
              <button type="button" className="lesson-nav__btn lesson-nav__btn--next" onClick={() => navigate(lessonRoute(next.id))}>
                <span className="muted small">Leçon suivante <ArrowRight size={14} aria-hidden /></span>
                <strong>{next.title}</strong>
              </button>
            ) : (
              <button type="button" className="lesson-nav__btn lesson-nav__btn--next" onClick={() => navigate('/academy')}>
                <span className="muted small">Fin du parcours</span>
                <strong>Retour à Academy</strong>
              </button>
            )}
          </nav>
        </main>

        <aside className="lesson-aside">
          <Card variant="filled" className="lesson-terms">
            <div className="card-head">
              <div>
                <p className="eyebrow">Glossaire</p>
                <h2 className="card-title">Notions clés</h2>
              </div>
            </div>
            <dl className="key-terms">
              {lesson.keyTerms.map((keyTerm) => (
                <div key={keyTerm.term}>
                  <dt>{keyTerm.term}</dt>
                  <dd>{keyTerm.definition}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card variant="tonal" className="lesson-coach-card">
            <span className="lesson-coach-card__icon" aria-hidden><MessageCircle size={22} /></span>
            <h3 className="card-title">Une notion à éclaircir ?</h3>
            <p className="muted small">TradeCoach reprend les idées de cette leçon étape par étape, avec des exemples et sans jargon inutile.</p>
            <Button variant="filled" size="sm" icon={Sparkles} onClick={() => navigate(coachRoute(lesson.id))}>
              Demander à TradeCoach
            </Button>
          </Card>
          {lesson.coachPrompt ? (
            <Card variant="outlined" className="lesson-prompt">
              <p className="eyebrow">Question suggérée</p>
              <p className="small">« {lesson.coachPrompt} »</p>
              <Button variant="text" size="sm" trailingIcon={ArrowRight} onClick={() => navigate(coachRoute(lesson.id))}>
                Poser cette question
              </Button>
            </Card>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
