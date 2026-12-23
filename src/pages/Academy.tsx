import { useMemo } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  GraduationCap,
  Lock,
  MessageCircle,
  Scale,
  ShieldCheck,
  Sparkles,
  Sprout,
  Trophy,
} from 'lucide-react';
import type { BadgeDefinition } from '../types';
import { COURSE_BADGES, COURSE_MODULES, LESSONS, getModuleLessons, TOTAL_LESSONS } from '../data/course';
import { useApp } from '../state/AppContext';
import {
  computeBadges,
  computeLearningStreak,
  getModuleProgress,
  getNextLesson,
  getOverallProgress,
} from '../domain/academy';
import { navigate, lessonRoute, coachRoute } from '../router';
import { Button, Card, Progress, cx } from '../components/ui';

const BADGE_ICONS: Record<BadgeDefinition['icon'], typeof Sprout> = {
  seedling: Sprout,
  compass: Compass,
  candles: Activity,
  shield: ShieldCheck,
  scales: Scale,
  trophy: Trophy,
};

function Ring({ value }: { value: number }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.max(0, Math.min(100, value)) / 100);
  return (
    <div className="academy-ring" role="img" aria-label={`Progression globale : ${value} %`}>
      <svg viewBox="0 0 108 108" width="108" height="108" aria-hidden>
        <circle cx="54" cy="54" r={radius} fill="none" stroke="var(--md-outline-variant)" strokeWidth="9" opacity="0.55" />
        <circle
          cx="54"
          cy="54"
          r={radius}
          fill="none"
          stroke="var(--md-primary)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 54 54)"
          className="academy-ring__value"
        />
      </svg>
      <span className="academy-ring__label num">{value} %</span>
    </div>
  );
}

export function AcademyPage() {
  const { data } = useApp();
  const progress = data.lessonProgress;
  const overall = useMemo(() => getOverallProgress(progress), [progress]);
  const nextLesson = useMemo(() => getNextLesson(progress), [progress]);
  const streak = useMemo(() => computeLearningStreak(progress), [progress]);
  const badges = useMemo(() => computeBadges(progress), [progress]);
  const earnedCount = badges.filter((badge) => badge.earned).length;
  const level = data.settings.level;

  return (
    <div className="page academy-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Formation</p>
          <h1 className="page-heading__title">Academy</h1>
          <p className="page-heading__sub">25 leçons progressives pour comprendre les marchés, les graphiques et la gestion du risque — à votre rythme.</p>
        </div>
        <div className="page-heading__actions">
          <Button variant="tonal" icon={MessageCircle} onClick={() => navigate(coachRoute())}>
            Ouvrir TradeCoach
          </Button>
        </div>
      </header>

      {/* Progression globale */}
      <Card variant="tonal" className="academy-hero">
        <div className="academy-hero__main">
          <div>
            <p className="eyebrow">Parcours débutant</p>
            <h2 className="academy-hero__title">Niveau {overall.levelLabel}</h2>
            <p className="academy-hero__sub">
              {overall.completed === 0
                ? 'Commencez par le module 1 pour découvrir les grandes classes d’actifs. Chaque leçon se termine par un quiz.'
                : overall.completed >= TOTAL_LESSONS
                  ? 'Vous avez terminé les 25 leçons. Relisez une notion ou posez vos questions à TradeCoach.'
                  : `Encore ${TOTAL_LESSONS - overall.completed} leçon${TOTAL_LESSONS - overall.completed > 1 ? 's' : ''} pour terminer le parcours. Prenez votre temps : la régularité compte plus que la vitesse.`}
            </p>
            <div className="academy-hero__stats">
              <span className="meta-pill"><BookOpen size={14} aria-hidden /> {overall.completed} / {overall.total} leçons</span>
              <span className="meta-pill"><Sparkles size={14} aria-hidden /> {earnedCount} / {COURSE_BADGES.length} badges</span>
              {streak > 0 ? <span className="meta-pill"><GraduationCap size={14} aria-hidden /> Série : {streak} jour{streak > 1 ? 's' : ''}</span> : null}
              {overall.averageScore !== null ? <span className="meta-pill num">Score moyen : {overall.averageScore} %</span> : null}
            </div>
            {nextLesson ? (
              <Button variant="filled" icon={BookOpen} trailingIcon={ArrowRight} onClick={() => navigate(lessonRoute(nextLesson.id))}>
                {overall.completed === 0 ? 'Commencer la première leçon' : 'Continuer le parcours'}
              </Button>
            ) : (
              <Button variant="filled" icon={BookOpen} onClick={() => navigate('/academy/lesson/m5-l4')}>
                Revoir la dernière leçon
              </Button>
            )}
          </div>
          <div className="academy-hero__ring">
            <Ring value={overall.pct} />
            <p className="muted small">Progression globale</p>
          </div>
        </div>
        <Progress value={overall.pct} label="Progression globale de la formation" />
        {nextLesson ? (
          <p className="academy-hero__next">
            <strong>Prochaine leçon :</strong> {nextLesson.title} <span className="muted">· {nextLesson.durationMinutes} min</span>
          </p>
        ) : null}
      </Card>

      {/* TradeCoach */}
      <Card variant="filled" className="academy-coach">
        <div className="academy-coach__icon" aria-hidden><Sparkles size={26} /></div>
        <div className="academy-coach__text">
          <p className="eyebrow">Assistant pédagogique local</p>
          <h2 className="card-title">Une question ? TradeCoach y répond</h2>
          <p className="muted">
            Explications étape par étape, adaptées à votre niveau ({level === 'beginner' ? 'débutant' : level === 'intermediate' ? 'intermédiaire' : 'avancé'}), analyse de vos opérations simulées à partir du journal local. Sans IA payante, sans signal d’achat ou de vente.
          </p>
        </div>
        <Button variant="filled" icon={MessageCircle} onClick={() => navigate(coachRoute())}>
          Poser une question
        </Button>
      </Card>

      {/* Badges */}
      <section aria-labelledby="badges-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">Récompenses pédagogiques</p>
            <h2 className="section-title" id="badges-title">Badges</h2>
          </div>
          <span className="muted small">Les badges récompensent uniquement la progression dans les leçons.</span>
        </div>
        <ul className="badge-grid">
          {badges.map(({ definition, earned }) => {
            const Icon = BADGE_ICONS[definition.icon] ?? Trophy;
            return (
              <li key={definition.id} className={cx('badge-card', earned && 'is-earned')}>
                <span className="badge-card__icon" aria-hidden>{earned ? <Icon size={22} /> : <Lock size={18} />}</span>
                <div>
                  <strong className="badge-card__title">{definition.title}</strong>
                  <p className="muted small">{definition.description}</p>
                </div>
                <span className={cx('badge-card__state', earned && 'is-earned')}>{earned ? 'Obtenu' : 'À débloquer'}</span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Modules */}
      <section aria-labelledby="modules-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">Parcours</p>
            <h2 className="section-title" id="modules-title">Les 5 modules</h2>
          </div>
        </div>
        <div className="module-list">
          {COURSE_MODULES.map((module) => {
            const moduleLessons = getModuleLessons(module.id);
            const moduleProgress = getModuleProgress(module.id, progress);
            const done = moduleProgress.completed === moduleProgress.total && moduleProgress.total > 0;
            return (
              <Card key={module.id} variant="filled" className={cx('module-card', done && 'is-complete')}>
                <div className="module-card__head">
                  <div className="module-card__title-row">
                    <span className="module-card__number" aria-hidden>{module.order}</span>
                    <div>
                      <p className="eyebrow">Module {module.order} · {moduleProgress.completed}/{moduleProgress.total} terminées</p>
                      <h3 className="module-card__title">{module.title}</h3>
                      <p className="muted small">{module.description}</p>
                    </div>
                  </div>
                  <div className="module-card__progress">
                    {done ? <span className="tag tag--simulable"><CheckCircle2 size={13} aria-hidden /> Module terminé</span> : <span className="muted small num">{moduleProgress.pct} %</span>}
                    <Progress value={moduleProgress.pct} label={`Progression du module ${module.title}`} />
                  </div>
                </div>
                <ol className="lesson-list">
                  {moduleLessons.map((lesson) => {
                    const record = progress[lesson.id];
                    const completed = Boolean(record?.completed);
                    const globalIndex = LESSONS.findIndex((item) => item.id === lesson.id) + 1;
                    const inProgress = Boolean(record && !record.completed);
                    return (
                      <li key={lesson.id}>
                        <button
                          type="button"
                          className={cx('lesson-row', completed && 'is-complete', inProgress && 'is-progress')}
                          onClick={() => navigate(lessonRoute(lesson.id))}
                        >
                          <span className="lesson-row__mark" aria-hidden>
                            {completed ? <CheckCircle2 size={22} /> : inProgress ? <span className="lesson-row__dot" /> : <Circle size={22} />}
                          </span>
                          <span className="lesson-row__num num" aria-hidden>{String(globalIndex).padStart(2, '0')}</span>
                          <span className="lesson-row__text">
                            <strong>{lesson.title}</strong>
                            <span className="muted small">{lesson.shortDescription}</span>
                          </span>
                          <span className="lesson-row__meta">
                            {completed && record?.score !== null && record?.score !== undefined ? (
                              <span className="tag tag--simulable num">Score {record.score} %</span>
                            ) : inProgress ? (
                              <span className="tag tag--warning">En cours</span>
                            ) : null}
                            <span className="muted small">{lesson.durationMinutes} min</span>
                          </span>
                          <ArrowRight size={18} className="lesson-row__chevron" aria-hidden />
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </Card>
            );
          })}
        </div>
      </section>

      <p className="home-disclaimer">
        Academy est un contenu pédagogique général. Aucune leçon ne constitue une recommandation d’investissement ni une garantie de résultat.
      </p>
    </div>
  );
}
