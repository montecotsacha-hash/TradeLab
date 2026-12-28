import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Flame,
  GraduationCap,
  MessageCircle,
  NotebookPen,
  Target,
  Trophy,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { useApp } from '../state/AppContext';
import { computeJournalStats, type JournalActivityItem } from '../domain/journal';
import { formatDateMedium, formatRelativeTime } from '../domain/format';
import { useAppReducedMotion } from '../services/motion';
import { navigate, lessonRoute, coachRoute } from '../router';
import { AnimatedNumber, Button, Card, EmptyState, cx } from '../components/ui';

const RING_RADIUS = 52;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/** Date locale à midi depuis une clé YYYY-MM-DD (évite les décalages de fuseau). */
function dayLabel(key: string): string {
  const [year, month, day] = key.split('-').map(Number);
  return formatDateMedium(new Date(year, (month || 1) - 1, day || 1, 12, 0, 0));
}

function ProgressRing({ value }: { value: number }) {
  const reducedMotion = useAppReducedMotion();
  const target = Math.max(0, Math.min(100, value));
  const [shown, setShown] = useState(() => (reducedMotion ? target : 0));

  useEffect(() => {
    if (reducedMotion) {
      setShown(target);
      return;
    }
    const frame = requestAnimationFrame(() => setShown(target));
    return () => cancelAnimationFrame(frame);
  }, [target, reducedMotion]);

  return (
    <div className="journal-ring" role="img" aria-label={`Progression du parcours : ${target} %`}>
      <svg viewBox="0 0 120 120" aria-hidden>
        <circle className="journal-ring__track" cx="60" cy="60" r={RING_RADIUS} />
        <circle
          className="journal-ring__value"
          cx="60"
          cy="60"
          r={RING_RADIUS}
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={RING_CIRCUMFERENCE * (1 - shown / 100)}
        />
      </svg>
      <span className="journal-ring__label">
        <AnimatedNumber value={target} duration={1000} format={(v) => `${Math.round(v)} %`} />
      </span>
    </div>
  );
}

function KpiCard({
  icon: Icon,
  tone,
  value,
  suffix,
  label,
  hint,
  index,
}: {
  icon: LucideIcon;
  tone: 'flame' | 'score' | 'badge' | 'quiz';
  value: number | null;
  suffix?: string;
  label: string;
  hint: string;
  index: number;
}) {
  return (
    <article className={cx('journal-kpi', `journal-kpi--${tone}`, 'journal-rise')} style={{ '--i': index } as CSSProperties}>
      <span className="journal-kpi__icon" aria-hidden>
        <Icon size={19} />
      </span>
      <p className="journal-kpi__value">
        {value === null ? (
          <span className="journal-kpi__empty">—</span>
        ) : (
          <>
            <AnimatedNumber value={value} animateOnMount duration={900} format={(v) => Math.round(v).toString()} />
            {suffix ? <span className="journal-kpi__suffix">{suffix}</span> : null}
          </>
        )}
      </p>
      <p className="journal-kpi__label">{label}</p>
      <p className="journal-kpi__hint">{hint}</p>
    </article>
  );
}

function ActivityRow({ item, index }: { item: JournalActivityItem; index: number }) {
  const Icon = item.kind === 'lesson-completed' ? CheckCircle2 : item.kind === 'coach' ? MessageCircle : BookOpen;
  const open = () => {
    if (item.kind === 'coach') navigate(coachRoute());
    else if (item.lessonId) navigate(lessonRoute(item.lessonId));
  };
  const time = formatRelativeTime(item.at);
  return (
    <li className="journal-activity journal-rise" style={{ '--i': index + 4 } as CSSProperties}>
      <button type="button" className={cx('journal-activity__row', `journal-activity__row--${item.kind}`)} onClick={open}>
        <span className="journal-activity__icon" aria-hidden>
          <Icon size={18} />
        </span>
        <span className="journal-activity__text">
          <strong>{item.title}</strong>
          <span className="muted small">{item.detail}</span>
        </span>
        <span className="journal-activity__time" title={formatDateMedium(item.at)}>
          {time}
        </span>
        <ChevronRight size={18} className="journal-activity__chevron" aria-hidden />
      </button>
    </li>
  );
}

export function JournalPage() {
  const { data } = useApp();
  const stats = useMemo(() => computeJournalStats(data), [data]);
  const weekMax = Math.max(1, ...stats.week.map((day) => day.count));

  return (
    <div className="page journal-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Journal de bord</p>
          <h1 className="page-heading__title">Journal</h1>
          <p className="page-heading__sub">L’essentiel de ta progression, en chiffres.</p>
        </div>
        <span className="level-badge">
          <GraduationCap size={15} aria-hidden /> {stats.levelLabel}
        </span>
      </header>

      {/* Grand chiffre : leçons terminées + anneau de progression */}
      <section className="journal-hero journal-rise" style={{ '--i': 0 } as CSSProperties} aria-label="Progression globale">
        <div className="journal-hero__main">
          <p className="journal-hero__label">Leçons terminées</p>
          <p className="journal-hero__big">
            <AnimatedNumber value={stats.completed} animateOnMount duration={1000} format={(v) => Math.round(v).toString()} />
            <span className="journal-hero__total"> / {stats.total}</span>
          </p>
          <p className="journal-hero__of">
            {stats.completed === 0
              ? 'Commence ta première leçon pour remplir ton journal.'
              : stats.completed >= stats.total
                ? 'Parcours terminé. Bravo !'
                : `Encore ${stats.total - stats.completed} leçon${stats.total - stats.completed > 1 ? 's' : ''} pour terminer le parcours.`}
          </p>
        </div>
        <ProgressRing value={stats.pct} />
      </section>

      {/* Quatre chiffres clés */}
      <section className="journal-kpis" aria-label="Chiffres clés">
        <KpiCard
          icon={Flame}
          tone="flame"
          value={stats.streak}
          suffix="j"
          label="Série en cours"
          hint={`Record : ${stats.longestStreak} j${stats.activeToday ? ' · aujourd’hui validé' : stats.streak > 0 ? ' · à entretenir' : ''}`}
          index={1}
        />
        <KpiCard
          icon={Target}
          tone="score"
          value={stats.averageScore}
          suffix="%"
          label="Score moyen"
          hint={stats.averageScore === null ? 'Aucun quiz terminé' : `Sur ${stats.completed} leçon${stats.completed > 1 ? 's' : ''} validée${stats.completed > 1 ? 's' : ''}`}
          index={2}
        />
        <KpiCard
          icon={Trophy}
          tone="badge"
          value={stats.badgesEarned}
          label="Badges gagnés"
          hint={`Sur ${stats.badgesTotal} badges`}
          index={3}
        />
        <KpiCard
          icon={Zap}
          tone="quiz"
          value={stats.quizAttempts}
          label="Quiz réalisés"
          hint={`${stats.completed} leçon${stats.completed > 1 ? 's' : ''} validée${stats.completed > 1 ? 's' : ''}`}
          index={4}
        />
      </section>

      <div className="journal-grid">
        {/* Activité des sept derniers jours */}
        <Card variant="filled" className="journal-week journal-rise" style={{ '--i': 5 } as CSSProperties}>
          <div className="card-head journal-week__head">
            <div>
              <p className="eyebrow">Activité</p>
              <h2 className="card-title">Ces 7 derniers jours</h2>
            </div>
            <span className="journal-week__total">
              <strong className="num">{stats.weekCount}</strong> leçon{stats.weekCount > 1 ? 's' : ''}
            </span>
          </div>
          <ol className="journal-bars" aria-label="Leçons terminées chaque jour sur les sept derniers jours">
            {stats.week.map((day, index) => {
              const height = day.active ? Math.max(14, Math.round((day.count / weekMax) * 100)) : 0;
              return (
                <li
                  key={day.key}
                  className={cx('journal-bar', day.active && 'is-active', day.today && 'is-today')}
                  title={`${dayLabel(day.key)} : ${day.count} leçon${day.count > 1 ? 's' : ''}`}
                >
                  <span className="journal-bar__value num" aria-hidden>
                    {day.count > 0 ? day.count : ''}
                  </span>
                  <span className="journal-bar__track" aria-hidden>
                    {height > 0 ? (
                      <span
                        className="journal-bar__fill"
                        style={{ height: `${height}%`, animationDelay: `${index * 55}ms` }}
                      />
                    ) : null}
                  </span>
                  <span className="journal-bar__letter" aria-hidden>
                    {day.letter}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="journal-week__msg">
            {stats.weekCount === 0 && stats.streak === 0
              ? 'Aucune leçon validée cette semaine. Une leçon suffit pour lancer la série.'
              : stats.streakMessage}
          </p>
        </Card>

        {/* Autres repères */}
        <Card variant="filled" className="journal-mini journal-rise" style={{ '--i': 6 } as CSSProperties}>
          <div className="card-head">
            <p className="eyebrow">Repères</p>
            <h2 className="card-title">Ton activité</h2>
          </div>
          <dl className="journal-mini__list">
            <div>
              <dt>Jours actifs</dt>
              <dd className="num">{stats.activeDays}</dd>
            </div>
            <div>
              <dt>Unités terminées</dt>
              <dd className="num">{stats.modulesCompleted} / {stats.modulesTotal}</dd>
            </div>
            <div>
              <dt>Questions à TradeCoach</dt>
              <dd className="num">{stats.coachQuestions}</dd>
            </div>
          </dl>
        </Card>
      </div>

      {/* Dernières activités */}
      <section aria-labelledby="journal-recent-title" className="journal-recent">
        <div className="section-head">
          <div>
            <p className="eyebrow">Historique</p>
            <h2 className="section-title" id="journal-recent-title">Dernières activités</h2>
          </div>
          {stats.recent.length > 0 ? <span className="muted small">Tes actions récentes</span> : null}
        </div>
        {stats.recent.length === 0 ? (
          <Card variant="filled">
            <EmptyState
              icon={NotebookPen}
              title="Ton journal est encore vide"
              description="Termine une leçon ou pose une question à TradeCoach : tes activités apparaîtront ici, avec tes chiffres clés."
              action={
                <Button variant="filled" icon={BookOpen} onClick={() => navigate('/academy')}>
                  Ouvrir Academy
                </Button>
              }
            />
          </Card>
        ) : (
          <ol className="journal-timeline">
            {stats.recent.map((item, index) => (
              <ActivityRow key={item.id} item={item} index={index} />
            ))}
          </ol>
        )}
      </section>

      <p className="home-disclaimer">
        Journal est un simple récapitulatif de ton activité d’apprentissage sur cet appareil. Il ne contient aucune opération réelle ni conseil financier.
      </p>
    </div>
  );
}
