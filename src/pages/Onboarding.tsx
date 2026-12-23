import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  BarChart3,
  BookOpen,
  Check,
  Coins,
  Gem,
  Globe2,
  GraduationCap,
  Landmark,
  Layers,
  Rocket,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import type { AssetCategory, LearningGoalId, TradingLevel } from '../types';
import { ASSET_CATEGORIES, CURRENCY_LABELS, SUPPORTED_CURRENCIES } from '../data/assets';
import { DISCLAIMER_TEXT } from '../state/defaults';
import { TOTAL_LESSONS } from '../data/course';
import { useApp } from '../state/AppContext';
import { navigate } from '../router';
import { BrandMark } from '../components/Brand';
import { Button, SelectField, TextField, cx } from '../components/ui';

const CATEGORY_ICONS: Record<AssetCategory, LucideIcon> = {
  crypto: Coins,
  stocks: Landmark,
  forex: ArrowRightLeft,
  indices: BarChart3,
  commodities: Gem,
};

const LEVEL_OPTIONS: { value: TradingLevel; label: string; description: string; icon: LucideIcon }[] = [
  { value: 'beginner', label: 'Débutant', description: 'Je découvre les marchés et le vocabulaire.', icon: GraduationCap },
  { value: 'intermediate', label: 'Intermédiaire', description: 'Je connais les bases et veux structurer ma pratique.', icon: TrendingUp },
  { value: 'advanced', label: 'Avancé', description: 'Je veux approfondir les risques et les indicateurs.', icon: Rocket },
];

const GOAL_OPTIONS: { value: LearningGoalId; label: string; description: string; icon: LucideIcon }[] = [
  { value: 'understand-markets', label: 'Comprendre les marchés', description: 'Actions, cryptomonnaies, Forex, indices et matières premières.', icon: Globe2 },
  { value: 'manage-position', label: 'Apprendre à gérer une position', description: 'Entrée, sortie, stop-loss et taille de position.', icon: ShieldCheck },
  { value: 'asset-classes', label: 'Découvrir les classes d’actifs', description: 'Leurs différences, leurs risques et leur volatilité.', icon: Layers },
  { value: 'discipline', label: 'Améliorer ma discipline', description: 'Journal, plan de trading et gestion des émotions.', icon: BookOpen },
  { value: 'financial-analysis', label: 'Bases de l’analyse financière', description: 'Chandeliers, tendances, volumes et indicateurs.', icon: BarChart3 },
];

const STEP_TITLES = ['Bienvenue', 'Votre profil', 'Vos objectifs'];

function StepHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="onboarding__heading">
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </header>
  );
}

function SelectableCard({
  selected,
  onClick,
  icon: Icon,
  title,
  description,
  multi,
}: {
  selected: boolean;
  onClick: () => void;
  icon: LucideIcon;
  title: string;
  description: string;
  multi?: boolean;
}) {
  return (
    <button type="button" className={cx('select-card', selected && 'is-selected')} aria-pressed={selected} onClick={onClick}>
      <span className="select-card__icon" aria-hidden>
        <Icon size={20} />
      </span>
      <span className="select-card__text">
        <span className="select-card__title">{title}</span>
        <span className="select-card__desc">{description}</span>
      </span>
      <span className={cx(multi ? 'select-card__check' : 'select-card__radio', selected && 'is-selected')} aria-hidden>
        {selected ? <Check size={14} /> : null}
      </span>
    </button>
  );
}

export function OnboardingPage() {
  const { actions, data } = useApp();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [name, setName] = useState('');
  const [currency, setCurrency] = useState('EUR');
  const [markets, setMarkets] = useState<AssetCategory[]>(['crypto', 'stocks']);
  const [level, setLevel] = useState<TradingLevel>('beginner');
  const [goals, setGoals] = useState<LearningGoalId[]>([]);
  const [celebrating, setCelebrating] = useState(false);

  const canContinue = useMemo(() => {
    if (step === 1) return markets.length > 0;
    if (step === 2) return goals.length > 0;
    return true;
  }, [step, markets.length, goals.length]);

  const goNext = () => {
    if (!canContinue) return;
    if (step === 2) {
      setCelebrating(true);
      return;
    }
    setDirection(1);
    setStep((current) => Math.min(2, current + 1));
  };

  const goBack = () => {
    setDirection(-1);
    setStep((current) => Math.max(0, current - 1));
  };

  // Animation de bienvenue puis finalisation de l'onboarding.
  useEffect(() => {
    if (!celebrating) return;
    const reduced =
      document.documentElement.dataset.motion === 'reduced' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(
      () => {
        actions.completeOnboarding({
          name,
          currency,
          interestedMarkets: markets,
          level,
          learningGoals: goals,
        });
        navigate('/home', { replace: true });
      },
      reduced ? 350 : 1900,
    );
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [celebrating]);

  const toggleMarket = (category: AssetCategory) => {
    setMarkets((previous) => (previous.includes(category) ? previous.filter((item) => item !== category) : [...previous, category]));
  };

  const toggleGoal = (goal: LearningGoalId) => {
    setGoals((previous) => (previous.includes(goal) ? previous.filter((item) => item !== goal) : [...previous, goal]));
  };

  if (celebrating) {
    return (
      <div className="onboarding onboarding--celebration">
        <div className="celebration" role="status" aria-live="polite">
          <div className="celebration__confetti" aria-hidden>
            {Array.from({ length: 14 }).map((_, index) => (
              <span key={index} className={`celebration__dot celebration__dot--${(index % 5) + 1}`} style={{ animationDelay: `${index * 55}ms` }} />
            ))}
          </div>
          <motion.div
            className="celebration__logo"
            initial={{ scale: 0.4, opacity: 0, rotate: -12 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 15 }}
          >
            <BrandMark size={104} />
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}>
            Bienvenue{name.trim() ? `, ${name.trim()}` : ''} !
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            Votre espace d’apprentissage est prêt.
          </motion.p>
          <motion.span className="celebration__badge" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.45 }}>
            <Sparkles size={16} aria-hidden /> Learn. Practice. Improve.
          </motion.span>
        </div>
      </div>
    );
  }

  let body: ReactNode = null;

  if (step === 0) {
    body = (
      <div className="onboarding__welcome">
        <motion.div
          className="onboarding__logo"
          initial={{ scale: 0.6, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 16 }}
        >
          <BrandMark size={96} />
        </motion.div>
        <motion.p className="onboarding__kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.18 }}>
          TradeLab
        </motion.p>
        <motion.h1 className="onboarding__tagline" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}>
          Learn. Practice. Improve.
        </motion.h1>
        <motion.p className="onboarding__lead" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }}>
          Découvrez les marchés, suivez vos actifs favoris et progressez à votre rythme grâce à des leçons claires et un coach pédagogique.
        </motion.p>
        <motion.div className="onboarding__pillars" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.48 }}>
          <span><GraduationCap size={17} aria-hidden /> {TOTAL_LESSONS} leçons</span>
          <span><BarChart3 size={17} aria-hidden /> Marchés en direct</span>
          <span><ShieldCheck size={17} aria-hidden /> 100 % pédagogique</span>
        </motion.div>
        <motion.div className="onboarding__disclaimer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.58 }}>
          <ShieldCheck size={18} aria-hidden />
          <p>{DISCLAIMER_TEXT}</p>
        </motion.div>
      </div>
    );
  } else if (step === 1) {
    body = (
      <div className="onboarding__form">
        <StepHeading title="Faisons connaissance" subtitle="Ces informations personnalisent votre expérience. Tout reste sur votre appareil et peut être modifié plus tard." />
        <TextField
          label="Nom ou pseudonyme"
          optional
          value={name}
          onValueChange={setName}
          placeholder="Ex. : Alex"
          maxLength={60}
          autoComplete="nickname"
          hint="Utilisé pour la salutation sur l’accueil."
        />
        <SelectField
          label="Devise principale"
          value={currency}
          onChange={setCurrency}
          options={SUPPORTED_CURRENCIES.map((code) => ({ value: code, label: CURRENCY_LABELS[code] ?? code }))}
          hint="Les montants affichés dans l’application seront exprimés dans cette devise."
        />
        <div className="field">
          <span className="field__label" id="markets-label">Marchés qui vous intéressent</span>
          <div className="chip-row" role="group" aria-labelledby="markets-label">
            {ASSET_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category.id];
              return (
                <button
                  key={category.id}
                  type="button"
                  className={cx('chip chip--filter chip--large', markets.includes(category.id) && 'is-selected')}
                  aria-pressed={markets.includes(category.id)}
                  onClick={() => toggleMarket(category.id)}
                >
                  <Icon size={16} aria-hidden />
                  <span>{category.label}</span>
                </button>
              );
            })}
          </div>
          <p className="field__hint">
            {markets.length === 0
              ? 'Choisissez au moins un marché pour continuer.'
              : 'Vous pourrez modifier ces préférences dans les paramètres.'}
          </p>
        </div>
        <div className="field">
          <span className="field__label" id="level-label">Votre niveau actuel</span>
          <div className="select-list" role="radiogroup" aria-labelledby="level-label">
            {LEVEL_OPTIONS.map((option) => (
              <SelectableCard
                key={option.value}
                selected={level === option.value}
                onClick={() => setLevel(option.value)}
                icon={option.icon}
                title={option.label}
                description={option.description}
              />
            ))}
          </div>
          <p className="field__hint">Le niveau adapte les explications de TradeCoach. Les réponses restent toujours accessibles à tous.</p>
        </div>
      </div>
    );
  } else {
    body = (
      <div className="onboarding__form">
        <StepHeading title="Quels sont vos objectifs ?" subtitle="Choisissez ce que vous aimeriez savoir faire à la fin du parcours. Vous pourrez les ajuster à tout moment." />
        <div className="select-list" role="group" aria-label="Objectifs pédagogiques">
          {GOAL_OPTIONS.map((goal) => (
            <SelectableCard
              key={goal.value}
              selected={goals.includes(goal.value)}
              onClick={() => toggleGoal(goal.value)}
              icon={goal.icon}
              title={goal.label}
              description={goal.description}
              multi
            />
          ))}
        </div>
        <p className="field__hint">
          {goals.length === 0
            ? 'Sélectionnez au moins un objectif pour continuer.'
            : `${goals.length} objectif${goals.length > 1 ? 's' : ''} sélectionné${goals.length > 1 ? 's' : ''}. Les badges récompensent uniquement la progression pédagogique.`}
        </p>
      </div>
    );
  }

  const progressPct = step === 0 ? 0 : (step / 3) * 100;

  return (
    <div className="onboarding">
      <div className="onboarding__backdrop" aria-hidden />
      <div className="onboarding__shell">
        {step > 0 ? (
          <header className="onboarding__topbar">
            <button type="button" className="onboarding__back" onClick={goBack} aria-label="Étape précédente">
              <ArrowLeft size={20} aria-hidden />
            </button>
            <span className="onboarding__step-label">
              Étape {step + 1} sur 3 · {STEP_TITLES[step]}
            </span>
            <span className="onboarding__top-spacer" />
          </header>
        ) : (
          <div className="onboarding__top-spacer" />
        )}

        {step > 0 ? (
          <div className="onboarding__progress">
            <div className="onboarding__progress-track" aria-hidden>
              <motion.span animate={{ width: `${progressPct}%` }} transition={{ type: 'spring', stiffness: 180, damping: 24 }} />
            </div>
          </div>
        ) : null}

        <div className="onboarding__viewport">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={step}
              className="onboarding__slide"
              custom={direction}
              initial={{ opacity: 0, x: direction * 36 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -28 }}
              transition={{ duration: 0.28, ease: [0.2, 0, 0, 1] }}
            >
              {body}
            </motion.div>
          </AnimatePresence>
        </div>

        <footer className="onboarding__footer">
          {step === 0 ? (
            <Button variant="filled" size="lg" fullWidth trailingIcon={ArrowRight} onClick={goNext}>
              Commencer
            </Button>
          ) : (
            <>
              <Button variant="text" size="lg" icon={ArrowLeft} onClick={goBack}>
                Retour
              </Button>
              <Button
                variant="filled"
                size="lg"
                trailingIcon={step === 2 ? Sparkles : ArrowRight}
                disabled={!canContinue}
                onClick={goNext}
              >
                {step === 2 ? 'Terminer et entrer' : 'Continuer'}
              </Button>
            </>
          )}
        </footer>
        {step === 0 && data.settings.onboardingCompleted ? (
          <p className="onboarding__already">Un profil existe déjà sur cet appareil : terminer cet onboarding le remplacera.</p>
        ) : null}
      </div>
    </div>
  );
}
