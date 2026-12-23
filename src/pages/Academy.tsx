import { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  BookOpen,
  Check,
  Compass,
  Flame,
  Lock,
  MessageCircle,
  Play,
  Scale,
  ShieldCheck,
  Sparkles,
  Sprout,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import type { BadgeDefinition, Lesson } from '../types';
import { COURSE_BADGES, COURSE_MODULES, LESSONS, getModuleLessons } from '../data/course';
import { useApp } from '../state/AppContext';
import {
  computeBadges,
  getModuleProgress,
  getNextLesson,
  getOverallProgress,
} from '../domain/academy';
import { getStreakSummary, getStreakWeek } from '../domain/streak';
import { navigate, lessonRoute, coachRoute } from '../router';
import { Progress, cx } from '../components/ui';
import { Mascot } from '../components/Mascot';

const BADGE_ICONS: Record<BadgeDefinition['icon'], typeof Sprout> = {
  seedling: Sprout,
  compass: Compass,
  candles: Activity,
  shield: ShieldCheck,
  scales: Scale,
  trophy: Trophy,
};

// Positions horizontales (en %) des nœuds pour un parcours en zigzag.
const NODE_X = [50, 74, 50, 26, 50];
const ROW_HEIGHT = 136;
const PATH_TOP = 52;
const FIRST_Y = 52;

function buildPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i += 1) {
    const previous = points[i - 1];
    const current = points[i];
    const midX = (previous.x + current.x) / 2;
    d += ` C ${midX} ${previous.y}, ${midX} ${current.y}, ${current.x} ${current.y}`;
  }
  return d;
}

function LessonNode({
  lesson,
  index,
  state,
  score,
  nextLessonId,
}: {
  lesson: Lesson;
  index: number;
  state: 'done' | 'current' | 'progress' | 'todo';
  score: number | null | undefined;
  nextLessonId: string | null;
}) {
  const x = NODE_X[index % NODE_X.length];
  const y = FIRST_Y + index * ROW_HEIGHT;
  const isCurrent = state === 'current' || state === 'progress';
  const isDone = state === 'done';

  return (
    <div className="duo-node-slot" style={{ left: `${x}%`, top: `${PATH_TOP + y - 39}px` }}>
      <motion.button
        type="button"
        className={cx('duo-node', `duo-node--${state}`)}
        onClick={() => navigate(lessonRoute(lesson.id))}
        aria-label={`${lesson.title}${isDone ? ' — terminée' : isCurrent ? ' — à faire' : ''}`}
        aria-current={nextLessonId === lesson.id ? 'step' : undefined}
        initial={{ opacity: 0, y: 18, scale: 0.82 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.92, y: 5 }}
        transition={{ type: 'spring', stiffness: 340, damping: 21, delay: Math.min(index * 0.05, 0.25) }}
      >
        {isCurrent ? (
          <motion.span
            className="duo-node__cta"
            initial={{ opacity: 0, y: 6, scale: 0.9 }}
            animate={{ opacity: 1, y: [0, -3, 0], scale: 1 }}
            transition={{ y: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }, opacity: { duration: 0.3 }, scale: { duration: 0.3 } }}
            aria-hidden
          >
            {state === 'current' ? 'COMMENCER' : 'REPRENDRE'}
          </motion.span>
        ) : null}
        <span className="duo-node__circle" aria-hidden>
          {isCurrent ? <span className="duo-node__halo" /> : null}
          {isDone ? (
            <Check size={34} strokeWidth={3.4} />
          ) : isCurrent ? (
            <Play size={28} fill="currentColor" strokeWidth={0} />
          ) : (
            <BookOpen size={26} strokeWidth={2.4} />
          )}
        </span>
        <span className="duo-node__label">{lesson.title}</span>
        {isDone && score !== null && score !== undefined ? (
          <span className="duo-node__score">
            <Zap size={11} aria-hidden fill="currentColor" /> {score} %
          </span>
        ) : (
          <span className="duo-node__score duo-node__score--muted">{lesson.durationMinutes} min</span>
        )}
      </motion.button>
    </div>
  );
}

export function AcademyPage() {
  const { data } = useApp();
  const progress = data.lessonProgress;
  const overall = useMemo(() => getOverallProgress(progress), [progress]);
  const nextLesson = useMemo(() => getNextLesson(progress), [progress]);
  const streak = useMemo(() => getStreakSummary(data.streak), [data.streak]);
  const streakWeek = useMemo(() => getStreakWeek(data.streak), [data.streak]);
  const badges = useMemo(() => computeBadges(progress), [progress]);
  const earnedCount = badges.filter((badge) => badge.earned).length;
  const level = data.settings.level;

  const startLesson = () => {
    if (nextLesson) navigate(lessonRoute(nextLesson.id));
    else navigate(lessonRoute(LESSONS[0].id));
  };

  return (
    <div className="page academy-page duo-academy">
      {/* En-tête ludique */}
      <section className="duo-hero" aria-labelledby="academy-title">
        <div className="duo-hero__top">
          <div className="duo-hero__bubble">
            <p className="eyebrow">Academy · Niveau {overall.levelLabel}</p>
            <h1 className="duo-hero__title" id="academy-title">
              {overall.completed === 0
                ? 'Apprends le trading en t’amusant'
                : overall.completed >= overall.total
                  ? 'Parcours terminé, bravo !'
                  : 'Garde ton élan, chaque leçon compte'}
            </h1>
            <p className="duo-hero__sub">
              {overall.completed === 0
                ? 'Des leçons courtes, des questions concrètes et une correction immédiate. Aucune histoire, que du trading.'
                : nextLesson
                  ? `Prochaine étape : ${nextLesson.title}. Une leçon de ${nextLesson.durationMinutes} min et son quiz pour ancrer les réflexes.`
                  : `Tu as terminé les ${overall.total} leçons. Révise une leçon ou interroge TradeCoach sur un point précis.`}
            </p>
          </div>
          <Mascot size={136} mood={overall.completed > 0 && overall.completed < overall.total ? 'cheer' : 'happy'} className="duo-hero__mascot" />
        </div>

        {/* Série d'apprentissage (streak) */}
        <section
          className={cx('duo-streak', streak.activeToday && 'is-secured', streak.atRisk && 'is-risk')}
          aria-label="Série d’apprentissage"
        >
          <div className="duo-streak__top">
            <span className="duo-streak__flame" aria-hidden><Flame size={30} fill="currentColor" /></span>
            <div className="duo-streak__titles">
              <p className="duo-streak__eyebrow">Série d’apprentissage</p>
              <p className="duo-streak__count">
                <strong className="num">{streak.current}</strong> jour{streak.current > 1 ? 's' : ''} de suite
                <span className="duo-streak__record"> · record {streak.longest}</span>
              </p>
            </div>
            {streak.activeToday ? <span className="duo-streak__pill is-done"><Check size={13} strokeWidth={3} aria-hidden /> Aujourd’hui validé</span> : null}
            {streak.atRisk ? <span className="duo-streak__pill is-risk">À entretenir</span> : null}
          </div>
          <ol className="duo-streak__week" aria-label="Activité des sept derniers jours">
            {streakWeek.map((day) => (
              <li
                key={day.key}
                className={cx('duo-streak__day', day.active && 'is-active', day.today && 'is-today')}
                title={`${day.key}${day.active ? ' — leçon validée' : ''}${day.today ? ' — aujourd’hui' : ''}`}
              >
                <span className="duo-streak__letter" aria-hidden>{day.letter}</span>
                <span className="duo-streak__dot" aria-hidden>
                  {day.active ? <Flame size={13} fill="currentColor" /> : <span className="num">{day.dayNumber}</span>}
                </span>
              </li>
            ))}
          </ol>
          <p className="duo-streak__msg">
            {streak.message}
            {streak.nextMilestone !== null && streak.current > 0 && streak.daysToMilestone !== null
              ? ` Prochain palier : ${streak.nextMilestone} jours (encore ${streak.daysToMilestone}).`
              : ''}
          </p>
        </section>

        <div className="duo-stats">
          <div className="duo-stat duo-stat--units">
            <span className="duo-stat__icon" aria-hidden><BookOpen size={20} /></span>
            <strong className="num">{overall.modulesCompleted}/{COURSE_MODULES.length}</strong>
            <span>unité{overall.modulesCompleted > 1 ? 's' : ''} terminée{overall.modulesCompleted > 1 ? 's' : ''}</span>
          </div>
          <div className="duo-stat duo-stat--bolt">
            <span className="duo-stat__icon" aria-hidden><Zap size={20} fill="currentColor" /></span>
            <strong className="num">{overall.completed}</strong>
            <span>leçon{overall.completed > 1 ? 's' : ''} terminée{overall.completed > 1 ? 's' : ''}</span>
          </div>
          <div className="duo-stat duo-stat--trophy">
            <span className="duo-stat__icon" aria-hidden><Trophy size={20} /></span>
            <strong className="num">{earnedCount}</strong>
            <span>badge{earnedCount > 1 ? 's' : ''} gagné{earnedCount > 1 ? 's' : ''}</span>
          </div>
          <div className="duo-stat duo-stat--target">
            <span className="duo-stat__icon" aria-hidden><Target size={20} /></span>
            <strong className="num">{overall.averageScore !== null ? `${overall.averageScore} %` : '—'}</strong>
            <span>score moyen</span>
          </div>
        </div>

        <div className="duo-overall">
          <div className="row between small">
            <span>Progression du parcours · {overall.total} leçons en {COURSE_MODULES.length} unités</span>
            <strong className="num">{overall.pct} %</strong>
          </div>
          <Progress value={overall.pct} label="Progression globale de la formation" />
        </div>

        <div className="duo-hero__cta">
          <motion.button
            type="button"
            className="duo-cta"
            onClick={startLesson}
            whileHover={{ y: -2 }}
            whileTap={{ y: 4, scale: 0.985 }}
            transition={{ type: 'spring', stiffness: 480, damping: 24 }}
          >
            <Play size={20} fill="currentColor" aria-hidden />
            {overall.completed === 0
              ? 'Commencer la première leçon'
              : nextLesson
                ? 'Continuer mon parcours'
                : 'Réviser une leçon'}
          </motion.button>
          <button type="button" className="duo-hero__coach" onClick={() => navigate(coachRoute())}>
            <Sparkles size={16} aria-hidden /> Demander à TradeCoach
          </button>
        </div>
      </section>

      {/* Parcours en zigzag */}
      <section className="duo-units" aria-label="Parcours de leçons">
        {COURSE_MODULES.map((module, moduleIndex) => {
          const lessons = getModuleLessons(module.id);
          const moduleProgress = getModuleProgress(module.id, progress);
          const done = moduleProgress.completed === moduleProgress.total && moduleProgress.total > 0;
          const height = PATH_TOP + lessons.length * ROW_HEIGHT + 28;
          const points = lessons.map((_, i) => ({ x: NODE_X[i % NODE_X.length], y: FIRST_Y + i * ROW_HEIGHT }));
          const pathD = buildPath(points);

          return (
            <section key={module.id} className={cx('duo-unit', `duo-unit--${(moduleIndex % 5) + 1}`, done && 'is-complete')}>
              <header className="duo-unit__header">
                <div className="duo-unit__head-text">
                  <span className="duo-unit__badge">Unité {module.order}</span>
                  <h2 className="duo-unit__title">{module.title}</h2>
                  <p className="duo-unit__desc">{module.description}</p>
                </div>
                <div className="duo-unit__meta">
                  {done ? (
                    <span className="duo-unit__done"><Check size={14} strokeWidth={3} aria-hidden /> Terminé</span>
                  ) : (
                    <span className="duo-unit__count num">{moduleProgress.completed}/{moduleProgress.total}</span>
                  )}
                </div>
              </header>

              <div className="duo-unit__body">
                <div className="duo-path" style={{ height }}>
                  <svg
                    className="duo-path__svg"
                    viewBox={`0 0 100 ${height}`}
                    preserveAspectRatio="none"
                    aria-hidden
                  >
                    <path
                      d={pathD}
                      fill="none"
                      stroke="var(--md-outline-variant)"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray="0.1 11"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                  {lessons.map((lesson, index) => {
                    const record = progress[lesson.id];
                    const completed = Boolean(record?.completed);
                    const inProgress = Boolean(record && !record.completed);
                    const isNext = nextLesson?.id === lesson.id;
                    const state: 'done' | 'current' | 'progress' | 'todo' = completed
                      ? 'done'
                      : isNext
                        ? 'current'
                        : inProgress
                          ? 'progress'
                          : 'todo';
                    return (
                      <LessonNode
                        key={lesson.id}
                        lesson={lesson}
                        index={index}
                        state={state}
                        score={record?.score}
                        nextLessonId={nextLesson?.id ?? null}
                      />
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </section>

      {/* TradeCoach */}
      <section className="duo-coach">
        <div className="duo-coach__icon" aria-hidden>
          <Sparkles size={26} />
        </div>
        <div className="duo-coach__text">
          <p className="eyebrow">Assistant pédagogique local</p>
          <h2 className="card-title">Un doute sur une notion ? TradeCoach explique étape par étape</h2>
          <p className="muted small">
            Adapté à ton niveau ({level === 'beginner' ? 'débutant' : level === 'intermediate' ? 'intermédiaire' : 'avancé'}), pour expliquer les notions des leçons et les données de marché.
            Sans IA payante, sans signal d’achat ou de vente.
          </p>
        </div>
        <button type="button" className="duo-secondary" onClick={() => navigate(coachRoute())}>
          <MessageCircle size={17} aria-hidden /> Poser une question
        </button>
      </section>

      {/* Badges */}
      <section aria-labelledby="badges-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">Récompenses</p>
            <h2 className="section-title" id="badges-title">Tes badges</h2>
          </div>
          <span className="muted small">{earnedCount} / {COURSE_BADGES.length} obtenus</span>
        </div>
        <ul className="duo-badges">
          {badges.map(({ definition, earned }, index) => {
            const Icon = BADGE_ICONS[definition.icon] ?? Trophy;
            return (
              <motion.li
                key={definition.id}
                className={cx('duo-badge', earned && 'is-earned')}
                initial={{ opacity: 0, y: 14, scale: 0.94 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ type: 'spring', stiffness: 320, damping: 22, delay: index * 0.04 }}
              >
                <span className="duo-badge__icon" aria-hidden>
                  {earned ? <Icon size={24} /> : <Lock size={18} />}
                </span>
                <div>
                  <strong className="duo-badge__title">{definition.title}</strong>
                  <p className="muted small">{definition.description}</p>
                </div>
                <span className={cx('duo-badge__state', earned && 'is-earned')}>{earned ? 'Obtenu' : 'À débloquer'}</span>
              </motion.li>
            );
          })}
        </ul>
      </section>

      <p className="home-disclaimer">
        Academy est un contenu pédagogique général sur le trading. Aucune leçon ne constitue une recommandation d’investissement ni une garantie de résultat.
      </p>
    </div>
  );
}
