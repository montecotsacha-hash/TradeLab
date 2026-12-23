import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Check,
  Cloud,
  CloudDownload,
  CloudOff,
  CloudUpload,
  Database,
  Download,
  ExternalLink,
  FileJson,
  FileSpreadsheet,
  Code,
  HardDrive,
  Info,
  LogOut,
  Mail,
  Monitor,
  Moon,
  Palette,
  RefreshCw,
  RotateCcw,
  Save,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
  Upload,
  User,
  type LucideIcon,
} from 'lucide-react';
import type { AssetCategory, LearningGoalId, ThemeMode, TradingLevel } from '../types';
import { ASSET_CATEGORIES, CURRENCY_LABELS, SUPPORTED_CURRENCIES } from '../data/assets';
import { useApp } from '../state/AppContext';
import { useUI } from '../state/UIContext';
import { useNativeState, usePwaState, useAppUpdateState } from '../hooks/useNativeState';
import { applyPwaUpdate, checkForUpdate } from '../services/pwa';
import { applyAppUpdate, checkForAppUpdate, getAppUpdateSnapshot } from '../services/appUpdate';
import { getInstallInstructions, haptic, hasNativeBridge, promptInstall, resetInstallBannerDismissal, setHapticsEnabled } from '../services/native';
import {
  computeStoragePercent,
  formatBytes,
  getStorageStatus,
  requestPersistentStorage,
  shareApp,
  type StorageStatus,
} from '../services/device';
import { APP_NAME, APP_REPO_URL, APP_VERSION, DISCLAIMER_TEXT } from '../state/defaults';
import { ACCENT_PRESETS, DEFAULT_ACCENT, parseHexColor } from '../theme/scheme';
import { downloadBackup, downloadJournalCsv, validateBackupFile } from '../services/exportImport';
import { formatDateTime, formatMoney } from '../domain/format';
import { BrandMark } from '../components/Brand';
import {
  Button,
  Callout,
  Card,
  ConfirmDialog,
  SegmentedButtons,
  SelectField,
  Switch,
  TextField,
  cx,
} from '../components/ui';

type SectionId = 'profile' | 'currency' | 'appearance' | 'app' | 'data' | 'sync' | 'about';

const SECTIONS: { id: SectionId; label: string; icon: LucideIcon }[] = [
  { id: 'profile', label: 'Profil', icon: User },
  { id: 'currency', label: 'Devise principale', icon: ArrowRightLeft },
  { id: 'appearance', label: 'Apparence', icon: Palette },
  { id: 'app', label: 'Application', icon: Smartphone },
  { id: 'data', label: 'Données', icon: Database },
  { id: 'sync', label: 'Synchronisation', icon: Cloud },
  { id: 'about', label: 'À propos', icon: Info },
];

const GOAL_LABELS: { id: LearningGoalId; label: string }[] = [
  { id: 'understand-markets', label: 'Comprendre les marchés' },
  { id: 'manage-position', label: 'Apprendre à gérer une position' },
  { id: 'asset-classes', label: 'Découvrir les classes d’actifs' },
  { id: 'discipline', label: 'Améliorer ma discipline' },
  { id: 'financial-analysis', label: 'Bases de l’analyse financière' },
];

const LEVEL_LABELS: { value: TradingLevel; label: string }[] = [
  { value: 'beginner', label: 'Débutant' },
  { value: 'intermediate', label: 'Intermédiaire' },
  { value: 'advanced', label: 'Avancé' },
];

const THEME_OPTIONS: { value: ThemeMode; label: string; icon: LucideIcon }[] = [
  { value: 'system', label: 'Automatique', icon: Monitor },
  { value: 'light', label: 'Clair', icon: Sun },
  { value: 'dark', label: 'Sombre', icon: Moon },
];

export function SettingsPage({ section }: { section: string | null }) {
  const app = useApp();
  const { data, actions, sync, syncConfigured, authEmail, syncBusy, sendMagicLinkEmail, signOutSyncAccount, syncNow, restoreSyncBackup, storageWarning } = app;
  const { showToast, online } = useUI();
  const [activeSection, setActiveSection] = useState<SectionId>('profile');

  // Profil
  const [name, setName] = useState(data.settings.name);
  const [level, setLevel] = useState<TradingLevel>(data.settings.level);
  const [markets, setMarkets] = useState<AssetCategory[]>(data.settings.interestedMarkets);
  const [goals, setGoals] = useState<LearningGoalId[]>(data.settings.learningGoals);

  // Apparence
  const [accentInput, setAccentInput] = useState(data.settings.accentColor);
  const [accentError, setAccentError] = useState<string | null>(null);

  // Devise
  const [currencyChoice, setCurrencyChoice] = useState(data.settings.currency);
  const [confirmCurrency, setConfirmCurrency] = useState(false);

  // Données
  const [pendingImport, setPendingImport] = useState<{ file: Awaited<ReturnType<typeof validateBackupFile>>; fileName: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState<'portfolio' | 'academy' | 'app' | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  // Synchronisation
  const [email, setEmail] = useState('');
  const [magicMessage, setMagicMessage] = useState<string | null>(null);
  const [sendingMagic, setSendingMagic] = useState(false);
  const [confirmPull, setConfirmPull] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // Application (PWA installée, mises à jour, haptique)
  const native = useNativeState();
  const pwa = usePwaState();
  const appUpdate = useAppUpdateState();
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updatingApp, setUpdatingApp] = useState(false);
  const [updateMessage, setUpdateMessage] = useState<{ tone: 'info' | 'success' | 'warning' | 'error'; text: string } | null>(null);
  const [storage, setStorage] = useState<StorageStatus | null>(null);
  const [protectingStorage, setProtectingStorage] = useState(false);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void getStorageStatus().then((status) => {
      if (!cancelled) setStorage(status);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (section && (SECTIONS as { id: string }[]).some((item) => item.id === section)) {
      setActiveSection(section as SectionId);
    }
  }, [section]);

  // Chaque brouillon ne se resynchronise que si SON réglage change (import, reset…),
  // jamais quand une autre préférence est modifiée.
  useEffect(() => {
    setName(data.settings.name);
    setLevel(data.settings.level);
    setMarkets(data.settings.interestedMarkets);
    setGoals(data.settings.learningGoals);
  }, [data.settings.name, data.settings.level, data.settings.interestedMarkets, data.settings.learningGoals]);

  useEffect(() => {
    setAccentInput((previous) => {
      const previousHex = parseHexColor(previous);
      if (previousHex && previousHex.toUpperCase() === data.settings.accentColor.toUpperCase()) return previous;
      return data.settings.accentColor;
    });
  }, [data.settings.accentColor]);

  useEffect(() => {
    setCurrencyChoice(data.settings.currency);
  }, [data.settings.currency]);

  const profileDirty =
    name.trim() !== data.settings.name ||
    level !== data.settings.level ||
    JSON.stringify([...markets].sort()) !== JSON.stringify([...data.settings.interestedMarkets].sort()) ||
    JSON.stringify([...goals].sort()) !== JSON.stringify([...data.settings.learningGoals].sort());

  const goToSection = (id: SectionId) => {
    setActiveSection(id);
    // Met à jour l'URL sans recharger ni remonter la page (le routeur écoute hashchange/popstate).
    if (typeof window !== 'undefined') {
      const hash = `#/settings?section=${encodeURIComponent(id)}`;
      if (window.location.hash !== hash) {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hash}`);
      }
    }
  };

  const toggleMarket = (category: AssetCategory) => {
    setMarkets((previous) => (previous.includes(category) ? previous.filter((item) => item !== category) : [...previous, category]));
  };

  const toggleGoal = (goal: LearningGoalId) => {
    setGoals((previous) => (previous.includes(goal) ? previous.filter((item) => item !== goal) : [...previous, goal]));
  };

  const handleSaveProfile = () => {
    if (markets.length === 0) {
      showToast('Choisissez au moins un marché qui vous intéresse.', 'error');
      return;
    }
    actions.updateSettings({ name, level, interestedMarkets: markets, learningGoals: goals });
    showToast('Profil enregistré.', 'success');
  };

  const handleAccentPreset = (hex: string) => {
    setAccentError(null);
    setAccentInput(hex);
    actions.updateSettings({ accentColor: hex });
  };

  const handleAccentHex = (value: string) => {
    setAccentInput(value);
    const parsed = parseHexColor(value);
    if (!parsed) {
      if (value.trim().length >= 6) setAccentError('Code hexadécimal invalide (ex. : #586A82).');
      return;
    }
    setAccentError(null);
    actions.updateSettings({ accentColor: parsed });
  };

  const handleCurrencyConfirm = () => {
    const success = actions.changeCurrencyAndResetPortfolio(currencyChoice);
    setConfirmCurrency(false);
    if (success) {
      showToast(`Devise principale mise à jour (${currencyChoice}). Le portefeuille virtuel a été réinitialisé.`, 'success');
    } else {
      setCurrencyChoice(data.settings.currency);
      showToast('La devise n’a pas pu être modifiée.', 'error');
    }
  };

  const handleImportFile = async (file: File | null) => {
    if (!file) return;
    try {
      if (file.size > 8 * 1024 * 1024) {
        showToast('Fichier trop volumineux : un export JSON TradeLab dépasse rarement 8 Mo.', 'error');
        return;
      }
      const text = await file.text();
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        showToast('Ce fichier n’est pas un JSON valide.', 'error');
        return;
      }
      const result = validateBackupFile(parsed);
      if (!result.ok) {
        showToast(`Import refusé : ${result.error}`, 'error');
        return;
      }
      setPendingImport({ file: result, fileName: file.name });
    } catch {
      showToast('Impossible de lire le fichier sélectionné.', 'error');
    }
  };

  const handleImportConfirm = () => {
    if (!pendingImport || !pendingImport.file.ok) return;
    actions.importBackupData(pendingImport.file.backup.data);
    setPendingImport(null);
    showToast('Sauvegarde importée. Vos données locales ont été remplacées.', 'success');
    goToSection('profile');
  };

  const handleResetConfirm = async () => {
    const kind = confirmReset;
    setConfirmReset(null);
    if (!kind) return;
    if (kind === 'portfolio') {
      actions.resetPortfolio();
      showToast('Portefeuille virtuel réinitialisé. Le capital initial est conservé.', 'success');
    } else if (kind === 'academy') {
      actions.resetAcademy();
      showToast('Progression Academy réinitialisée.', 'success');
    } else if (kind === 'app') {
      await actions.resetApp();
      showToast('Application réinitialisée. L’onboarding va s’afficher.', 'success');
      navigateHome();
    }
  };

  const navigateHome = () => {
    window.location.hash = '#/home';
  };

  const handleExportJson = () => {
    const result = downloadBackup(data);
    showToast(
      result === 'saved' ? 'Sauvegarde JSON exportée.' : 'Export JSON complet téléchargé.',
      'success',
    );
  };

  const handleExportCsv = () => {
    if (data.transactions.length === 0) {
      showToast('Aucune opération à exporter dans le journal.', 'info');
      return;
    }
    const result = downloadJournalCsv(data.transactions, data.journal);
    showToast(
      result === 'saved' ? 'Journal exporté.' : 'Export CSV du journal téléchargé.',
      'success',
    );
  };

  const handleSendMagicLink = async () => {
    const clean = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setMagicMessage('Saisissez une adresse e-mail valide.');
      return;
    }
    setSendingMagic(true);
    setMagicMessage(null);
    try {
      const result = await sendMagicLinkEmail(clean);
      setMagicMessage(result.message);
      showToast(result.message, result.ok ? 'success' : 'error');
    } finally {
      setSendingMagic(false);
    }
  };

  const runSync = async (mode: 'auto' | 'push' | 'pull') => {
    setSyncMessage(null);
    const outcome = await syncNow(mode);
    if (outcome.message) {
      setSyncMessage(outcome.message);
      showToast(outcome.message, outcome.status === 'error' || outcome.status === 'conflict' ? 'error' : outcome.status === 'up-to-date' ? 'info' : 'success');
    }
    if (mode === 'pull') setConfirmPull(false);
  };

  const handleRestoreBackup = async () => {
    const result = await restoreSyncBackup();
    showToast(result.message, result.ok ? 'success' : 'error');
  };

  const handleSignOut = async () => {
    await signOutSyncAccount();
    showToast('Déconnecté du compte de synchronisation. Les données locales restent intactes.', 'success');
  };

  const handleAppInstall = async () => {
    if (native.canPromptInstall) {
      const outcome = await promptInstall();
      if (outcome === 'accepted') showToast('Installation de TradeLab lancée.', 'success');
      else if (outcome === 'dismissed') showToast('Installation annulée. Vous pouvez réessayer à tout moment.', 'info');
      else showToast(getInstallInstructions(native.platform, native.standalone), 'info');
      return;
    }
    showToast(getInstallInstructions(native.platform, native.standalone), 'info');
  };

  const handleCheckUpdate = async () => {
    setCheckingUpdate(true);
    setUpdateMessage(null);
    try {
      const pwaResult = await checkForUpdate();
      const releaseResult = await checkForAppUpdate();
      const snapshot = getAppUpdateSnapshot();
      const releaseInfo = snapshot.info;
      if (releaseResult === 'update' && releaseInfo) {
        setUpdateMessage({
          tone: 'success',
          text: hasNativeBridge()
            ? `Nouvelle version ${releaseInfo.version} disponible. Touchez « Mettre à jour » pour la télécharger et l’installer.`
            : `Nouvelle version ${releaseInfo.version} disponible sur GitHub.`,
        });
        showToast('Nouvelle version disponible.', 'success');
      } else if (pwaResult === 'update') {
        setUpdateMessage({ tone: 'success', text: 'Une nouvelle version est prête. Redémarrez l’application pour l’installer.' });
        showToast('Mise à jour prête.', 'success');
      } else if (pwaResult === 'offline' || releaseResult === 'offline') {
        setUpdateMessage({ tone: 'warning', text: 'Vérification impossible hors ligne. Réessayez une fois reconnecté.' });
      } else if (releaseResult === 'current' || pwaResult === 'current') {
        setUpdateMessage({ tone: 'info', text: 'TradeLab est à jour.' });
        showToast('TradeLab est à jour.', 'success');
      } else if (releaseResult === 'error' || snapshot.error) {
        setUpdateMessage({ tone: 'warning', text: 'Vérification impossible pour le moment. Vérifiez votre connexion puis réessayez.' });
      } else {
        setUpdateMessage({ tone: 'info', text: 'Vérification des mises à jour indisponible sur cet appareil.' });
      }
    } finally {
      setCheckingUpdate(false);
    }
  };

  const handleApplyUpdate = async () => {
    setUpdatingApp(true);
    try {
      const outcome = await applyAppUpdate();
      if (outcome === 'started') showToast('Téléchargement de la mise à jour lancé.', 'success');
      else if (outcome === 'permission_required') showToast('Autorisez l’installation depuis TradeLab, puis réessayez.', 'info');
      else if (outcome === 'opened') showToast('Téléchargement ouvert dans le navigateur.', 'success');
      else if (outcome === 'unavailable') showToast('Mise à jour indisponible.', 'info');
      else showToast('Téléchargement de la mise à jour impossible.', 'error');
    } finally {
      setUpdatingApp(false);
    }
  };

  const handleHapticsToggle = (enabled: boolean) => {
    actions.updateSettings({ hapticsEnabled: enabled });
    setHapticsEnabled(enabled);
    if (enabled) haptic('tap');
    showToast(enabled ? 'Retours haptiques activés.' : 'Retours haptiques désactivés.', 'success');
  };

  const handleShareApp = async () => {
    setSharing(true);
    try {
      const result = await shareApp(typeof window !== 'undefined' ? window.location.href : '');
      if (result === 'copied') showToast('Lien TradeLab copié dans le presse-papiers.', 'success');
      else if (result === 'cancelled') showToast('Partage annulé.', 'info');
      else if (result === 'unavailable') showToast('Le partage n’est pas disponible sur cet appareil.', 'info');
    } finally {
      setSharing(false);
    }
  };

  const handleProtectStorage = async () => {
    setProtectingStorage(true);
    try {
      const granted = await requestPersistentStorage();
      setStorage(await getStorageStatus());
      showToast(
        granted
          ? 'Stockage local protégé contre l’effacement automatique.'
          : 'Le navigateur n’a pas accordé la protection. Vos données restent enregistrées localement et exportables en JSON.',
        granted ? 'success' : 'info',
      );
    } finally {
      setProtectingStorage(false);
    }
  };

  const initialCapitalLabel = useMemo(() => formatMoney(data.portfolio.initialCapital, data.portfolio.currency), [data.portfolio.initialCapital, data.portfolio.currency]);

  if (!app.hydrated) return null;

  return (
    <div className="page settings-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Préférences</p>
          <h1 className="page-heading__title">Paramètres</h1>
          <p className="page-heading__sub">Profil, devise, apparence, sauvegardes et synchronisation facultative. Tout est stocké sur cet appareil.</p>
        </div>
      </header>

      {storageWarning ? <Callout tone="error" title="Stockage local">{storageWarning}</Callout> : null}

      <div className="settings-layout">
        <nav className="settings-nav" role="tablist" aria-label="Sections des paramètres">
          {SECTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                className={cx('settings-nav__item', activeSection === item.id && 'is-active')}
                onClick={() => goToSection(item.id)}
                aria-selected={activeSection === item.id}
                aria-controls={`settings-${item.id}`}
              >
                <Icon size={18} aria-hidden />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="settings-content">
          {/* Profil */}
          <Card variant="filled" className="settings-card" id="settings-profile" hidden={activeSection !== 'profile'} role="tabpanel">
            <div className="settings-card__head">
              <span className="settings-card__icon" aria-hidden><User size={20} /></span>
              <div>
                <h2 className="card-title">Profil</h2>
                <p className="muted small">Ces informations personnalisent l’accueil et les réponses de TradeCoach.</p>
              </div>
            </div>
            <div className="settings-form-grid">
              <TextField label="Nom ou pseudonyme" optional value={name} onValueChange={setName} maxLength={60} placeholder="Ex. : Alex" hint="Affiché dans la salutation de l’accueil." />
              <SelectField label="Niveau" value={level} onChange={setLevel} options={LEVEL_LABELS} hint="Adapte le vocabulaire de TradeCoach." />
            </div>
            <div className="field">
              <span className="field__label">Marchés qui vous intéressent</span>
              <div className="chip-row">
                {ASSET_CATEGORIES.map((category) => (
                  <button key={category.id} type="button" className={cx('chip chip--filter', markets.includes(category.id) && 'is-selected')} aria-pressed={markets.includes(category.id)} onClick={() => toggleMarket(category.id)}>
                    {category.label}
                  </button>
                ))}
              </div>
              <p className="field__hint">Utilisé pour suggérer des actifs et personnaliser l’exploration. Les cinq classes restent toujours consultables dans Marchés.</p>
            </div>
            <div className="field">
              <span className="field__label">Objectifs pédagogiques</span>
              <div className="chip-row">
                {GOAL_LABELS.map((goal) => (
                  <button key={goal.id} type="button" className={cx('chip chip--filter', goals.includes(goal.id) && 'is-selected')} aria-pressed={goals.includes(goal.id)} onClick={() => toggleGoal(goal.id)}>
                    {goal.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="settings-card__actions">
              <Button variant="filled" icon={Save} disabled={!profileDirty} onClick={handleSaveProfile}>
                Enregistrer le profil
              </Button>
              {profileDirty ? <span className="muted small">Modifications non enregistrées</span> : null}
            </div>
          </Card>

          {/* Devise */}
          <Card variant="filled" className="settings-card" id="settings-currency" hidden={activeSection !== 'currency'} role="tabpanel">
            <div className="settings-card__head">
              <span className="settings-card__icon" aria-hidden><ArrowRightLeft size={20} /></span>
              <div>
                <h2 className="card-title">Devise principale</h2>
                <p className="muted small">Devise du portefeuille virtuel : {data.settings.currency} · capital initial {initialCapitalLabel}.</p>
              </div>
            </div>
            <div className="settings-row">
              <SelectField
                label="Devise du portefeuille"
                value={currencyChoice}
                onChange={setCurrencyChoice}
                options={SUPPORTED_CURRENCIES.map((code) => ({ value: code, label: CURRENCY_LABELS[code] ?? code }))}
                hint="Les actifs cotés dans une autre devise sont convertis à partir des paires Forex disponibles."
                className="settings-row__field"
              />
              <Button
                variant="tonal"
                disabled={currencyChoice === data.settings.currency}
                onClick={() => setConfirmCurrency(true)}
              >
                Changer de devise
              </Button>
            </div>
            <Callout tone="warning" icon={AlertTriangle}>
              Changer de devise réinitialise le portefeuille virtuel (solde, positions, transactions, journal et historique de performance) avec le même montant numérique de capital initial. Exportez d’abord votre JSON si vous souhaitez conserver vos données.
            </Callout>
          </Card>

          {/* Apparence */}
          <Card variant="filled" className="settings-card" id="settings-appearance" hidden={activeSection !== 'appearance'} role="tabpanel">
            <div className="settings-card__head">
              <span className="settings-card__icon" aria-hidden><Palette size={20} /></span>
              <div>
                <h2 className="card-title">Apparence et animations</h2>
                <p className="muted small">Palette Material You générée à partir de votre couleur d’accent, en thème clair ou sombre.</p>
              </div>
            </div>
            <div className="field">
              <span className="field__label">Thème</span>
              <SegmentedButtons
                label="Thème de l’application"
                value={data.settings.theme}
                onChange={(value) => actions.updateSettings({ theme: value })}
                options={THEME_OPTIONS}
              />
              <p className="field__hint">« Automatique » suit le réglage clair/sombre de votre appareil.</p>
            </div>
            <div className="field">
              <span className="field__label">Couleur d’accent</span>
              <div className="accent-grid" role="group" aria-label="Couleurs d’accent prédéfinies">
                {ACCENT_PRESETS.map((preset) => {
                  const selected = data.settings.accentColor.toUpperCase() === preset.hex.toUpperCase();
                  return (
                    <button
                      key={preset.hex}
                      type="button"
                      className={cx('accent-swatch', selected && 'is-selected')}
                      aria-pressed={selected}
                      aria-label={`Couleur ${preset.name}`}
                      title={preset.name}
                      onClick={() => handleAccentPreset(preset.hex)}
                    >
                      <span className="accent-swatch__dot" style={{ background: preset.hex }} aria-hidden>
                        {selected ? <Check size={16} color="#fff" /> : null}
                      </span>
                      <span className="accent-swatch__name">{preset.name}</span>
                    </button>
                  );
                })}
              </div>
              <div className="accent-custom">
                <label className="accent-custom__picker" title="Choisir une couleur personnalisée">
                  <input type="color" value={parseHexColor(accentInput) ?? DEFAULT_ACCENT} onChange={(event) => handleAccentHex(event.target.value)} aria-label="Sélecteur de couleur personnalisée" />
                  <span style={{ background: parseHexColor(accentInput) ?? DEFAULT_ACCENT }} aria-hidden />
                </label>
                <TextField
                  label="Couleur personnalisée (hexadécimal)"
                  value={accentInput}
                  onValueChange={handleAccentHex}
                  placeholder="#586A82"
                  error={accentError}
                  className="accent-custom__field"
                  hint="La palette complète (surfaces, conteneurs, tons) est recalculée automatiquement. TradeLab ne lit pas les couleurs du fond d’écran Android."
                />
              </div>
            </div>
            <div className="field">
              <span className="field__label">Animations</span>
              <SegmentedButtons
                label="Préférence d’animations"
                value={data.settings.motion}
                onChange={(value) => actions.updateSettings({ motion: value })}
                options={[
                  { value: 'system', label: 'Système' },
                  { value: 'reduced', label: 'Réduites' },
                  { value: 'full', label: 'Complètes' },
                ]}
              />
              <p className="field__hint">« Système » respecte la préférence de réduction des animations de votre appareil. Le mode « Réduites » remplace les mouvements par des transitions discrètes.</p>
            </div>
            <div className="field">
              <span className="field__label">Source des cotations</span>
              <SegmentedButtons
                label="Source des cotations"
                value={data.settings.marketDataMode}
                onChange={(value) => {
                  actions.updateSettings({ marketDataMode: value });
                  showToast(value === 'demo' ? 'Mode démonstration forcé activé.' : 'Source automatique : cotations réelles si disponibles, sinon démonstration.', 'success');
                }}
                options={[
                  { value: 'auto', label: 'Automatique' },
                  { value: 'demo', label: 'Démonstration' },
                ]}
              />
              <p className="field__hint">
                « Automatique » interroge d’abord le proxy de marché du serveur (Yahoo Finance par défaut, Twelve Data si une clé est configurée). S’il est injoignable, l’application tente un accès direct (Yahoo Finance, Binance pour la crypto, ExchangeRate-API pour le Forex), puis bascule sur le moteur de démonstration local. Les données de démonstration portent toujours la mention « DONNÉES SIMULÉES ».
              </p>
            </div>
          </Card>

          {/* Application (PWA / comportement natif) */}
          <Card variant="filled" className="settings-card" id="settings-app" hidden={activeSection !== 'app'} role="tabpanel">
            <div className="settings-card__head">
              <span className="settings-card__icon" aria-hidden><Smartphone size={20} /></span>
              <div>
                <h2 className="card-title">Application</h2>
                <p className="muted small">Installation sur l’appareil, mises à jour, mode plein écran et retours haptiques.</p>
              </div>
            </div>
            <dl className="info-list">
              <div><dt>Mode d’affichage</dt><dd>{native.standalone ? 'Application installée (plein écran)' : 'Navigateur'}</dd></div>
              <div><dt>Appareil détecté</dt><dd>{native.platform === 'android' ? 'Android' : native.platform === 'ios' ? 'iPhone / iPad' : 'Ordinateur'}</dd></div>
              <div><dt>Version</dt><dd>TradeLab {APP_VERSION}{pwa.needRefresh ? ' · mise à jour prête' : pwa.registered ? ' · à jour' : ''}</dd></div>
              <div><dt>Hors ligne</dt><dd>{pwa.offlineReady || pwa.registered ? 'Prêt à fonctionner sans réseau' : 'Préparation automatique après la première visite'}</dd></div>
              <div>
                <dt>Stockage local</dt>
                <dd>
                  {storage
                    ? `${storage.persisted ? 'Protégé contre l’effacement' : storage.supported ? 'Géré par le navigateur' : 'Non disponible'}${
                        storage.usageBytes !== null ? ` · ${formatBytes(storage.usageBytes)} utilisés` : ''
                      }`
                    : 'Calcul en cours…'}
                </dd>
              </div>
            </dl>
            {!native.standalone ? (
              <div className="settings-app-install">
                <Button variant="filled" icon={Download} onClick={() => void handleAppInstall()}>
                  {native.canPromptInstall ? 'Installer l’application' : 'Comment installer ?'}
                </Button>
                {native.dismissedAt !== null ? (
                  <Button
                    variant="text"
                    size="sm"
                    icon={RefreshCw}
                    onClick={() => {
                      resetInstallBannerDismissal();
                      showToast('Le bandeau d’installation réapparaîtra sur l’accueil.', 'info');
                    }}
                  >
                    Réafficher le bandeau d’installation
                  </Button>
                ) : null}
                <p className="field__hint">{getInstallInstructions(native.platform, native.standalone)}</p>
              </div>
            ) : (
              <Callout tone="success" title="TradeLab est installée">
                L’application s’ouvre en plein écran, avec sa propre icône et ses raccourcis (Simulateur, Academy, Journal, Marchés).
              </Callout>
            )}
            <div className="field">
              <span className="field__label">Retours haptiques</span>
              <Switch
                checked={data.settings.hapticsEnabled}
                onChange={handleHapticsToggle}
                label="Vibrations courtes sur les actions clés"
              />
              <p className="field__hint">Vibration discrète au changement d’onglet, lors d’une bonne ou mauvaise réponse et après une opération simulée. Disponible sur Android et les navigateurs compatibles ; sans effet sur ordinateur.</p>
            </div>
            <div className="settings-app-update">
              <Button variant="tonal" icon={RefreshCw} loading={checkingUpdate} onClick={() => void handleCheckUpdate()}>
                Vérifier les mises à jour
              </Button>
              {pwa.needRefresh ? (
                <Button variant="filled" icon={RefreshCw} onClick={() => void applyPwaUpdate()}>
                  Redémarrer pour mettre à jour
                </Button>
              ) : null}
            </div>
            {appUpdate.available && appUpdate.info ? (() => {
              const downloading = appUpdate.installStatus === 'downloading';
              const installing = appUpdate.installStatus === 'installing';
              const working = updatingApp || downloading || installing;
              return (
                <div className="settings-app-update">
                  <Callout tone="success" title={`Nouvelle version ${appUpdate.info.version}`}>
                    {hasNativeBridge()
                      ? 'Téléchargez et installez la nouvelle version sans quitter l’application.'
                      : 'Une nouvelle version est disponible sur GitHub.'}
                  </Callout>
                  {hasNativeBridge() && appUpdate.installMessage ? (
                    <Callout tone={appUpdate.installStatus === 'failed' ? 'warning' : 'info'}>
                      {appUpdate.installMessage}
                    </Callout>
                  ) : null}
                  <Button
                    variant="filled"
                    icon={Download}
                    loading={working}
                    disabled={working}
                    onClick={() => void handleApplyUpdate()}
                  >
                    {downloading ? 'Téléchargement…' : installing ? 'Installation…' : 'Mettre à jour'}
                  </Button>
                </div>
              );
            })() : null}
            {updateMessage ? <Callout tone={updateMessage.tone}>{updateMessage.text}</Callout> : null}
            <p className="field__hint">Les mises à jour sont aussi vérifiées automatiquement à chaque retour dans l’application.</p>
            <div className="settings-app-tools">
              <Button variant="tonal" icon={Share2} loading={sharing} onClick={() => void handleShareApp()}>
                Partager TradeLab
              </Button>
              {storage?.supported && !storage.persisted ? (
                <Button variant="outlined" icon={HardDrive} loading={protectingStorage} onClick={() => void handleProtectStorage()}>
                  Protéger mes données locales
                </Button>
              ) : null}
            </div>
            <p className="field__hint">
              {storage && storage.usageBytes !== null && storage.quotaBytes !== null
                ? `Environ ${formatBytes(storage.usageBytes)} utilisés sur ${formatBytes(storage.quotaBytes)} disponibles (${computeStoragePercent(storage.usageBytes, storage.quotaBytes) ?? 0} %). `
                : ''}
              La protection du stockage limite l’effacement automatique de vos données par le navigateur. Pensez aussi à exporter une sauvegarde JSON.
            </p>
          </Card>

          {/* Données */}
          <Card variant="filled" className="settings-card" id="settings-data" hidden={activeSection !== 'data'} role="tabpanel">
            <div className="settings-card__head">
              <span className="settings-card__icon" aria-hidden><Database size={20} /></span>
              <div>
                <h2 className="card-title">Gestion des données</h2>
                <p className="muted small">Vos données (préférences, portefeuille, transactions, journal, favoris, leçons, conversation) sont stockées dans IndexedDB sur cet appareil.</p>
              </div>
            </div>
            <div className="settings-grid-2">
              <div className="settings-block">
                <h3 className="settings-block__title"><FileJson size={17} aria-hidden /> Export JSON</h3>
                <p className="muted small">Sauvegarde complète et lisible de toutes vos données TradeLab (schéma version 1).</p>
                <Button variant="tonal" icon={Download} onClick={handleExportJson}>Exporter mes données (JSON)</Button>
              </div>
              <div className="settings-block">
                <h3 className="settings-block__title"><Upload size={17} aria-hidden /> Import JSON</h3>
                <p className="muted small">Restaure une sauvegarde TradeLab exportée. Les données actuelles seront remplacées après confirmation.</p>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="visually-hidden"
                  onChange={(event) => {
                    void handleImportFile(event.target.files?.[0] ?? null);
                    event.target.value = '';
                  }}
                />
                <Button variant="tonal" icon={Upload} onClick={() => importInputRef.current?.click()}>Importer une sauvegarde</Button>
              </div>
              <div className="settings-block">
                <h3 className="settings-block__title"><FileSpreadsheet size={17} aria-hidden /> Export CSV du journal</h3>
                <p className="muted small">Tableur des opérations et annotations (séparateur point-virgule, encodage UTF-8). {data.transactions.length} opération{data.transactions.length > 1 ? 's' : ''} à exporter.</p>
                <Button variant="tonal" icon={Download} onClick={handleExportCsv}>Exporter le journal (CSV)</Button>
              </div>
              <div className="settings-block">
                <h3 className="settings-block__title"><ShieldCheck size={17} aria-hidden /> Stockage local</h3>
                <p className="muted small">Aucune donnée bancaire ni identifiant de courtier n’est demandé. Le stockage persistant est demandé au navigateur pour limiter les évictions.</p>
                <span className="tag tag--neutral">IndexedDB · usage local</span>
              </div>
            </div>

            <div className="settings-danger">
              <h3 className="settings-block__title"><ShieldAlert size={17} aria-hidden /> Réinitialisations</h3>
              <p className="muted small">Chaque action est définitive sur cet appareil et doit être confirmée. Pensez à exporter votre JSON au préalable.</p>
              <div className="settings-danger__actions">
                <Button variant="outlined" icon={RotateCcw} onClick={() => setConfirmReset('portfolio')}>Réinitialiser le portefeuille</Button>
                <Button variant="outlined" icon={RotateCcw} onClick={() => setConfirmReset('academy')}>Réinitialiser la formation</Button>
                <Button variant="danger" icon={Trash2} onClick={() => setConfirmReset('app')}>Réinitialiser toute l’application</Button>
              </div>
            </div>
          </Card>

          {/* Synchronisation */}
          <Card variant="filled" className="settings-card" id="settings-sync" hidden={activeSection !== 'sync'} role="tabpanel">
            <div className="settings-card__head">
              <span className="settings-card__icon" aria-hidden><Cloud size={20} /></span>
              <div>
                <h2 className="card-title">Synchronisation multi-appareils (facultative)</h2>
                <p className="muted small">Sauvegarde cloud Supabase avec authentification par lien magique et règles Row Level Security.</p>
              </div>
            </div>

            {!syncConfigured ? (
              <>
                <Callout tone="info" icon={CloudOff} title="Synchronisation cloud non configurée">
                  Cette version fonctionne en mode 100 % local : vos données restent dans IndexedDB et vous pouvez les transférer avec l’export/import JSON. La synchronisation cloud est facultative et n’est jamais requise pour utiliser TradeLab.
                </Callout>
                <p className="muted small">
                  Pour l’activer, un administrateur doit configurer un projet Supabase (table <code>tradelab_backups</code> avec RLS, script <code>supabase/schema.sql</code> fourni) et définir les variables d’environnement <code>VITE_SUPABASE_URL</code> et <code>VITE_SUPABASE_ANON_KEY</code> au moment de la compilation. Le forfait gratuit Supabase peut mettre un projet en pause après une période d’inactivité : l’application reste utilisable localement et affiche l’erreur sans supprimer vos données.
                </p>
              </>
            ) : !authEmail ? (
              <>
                <p className="muted small">Connectez-vous avec votre e-mail : vous recevrez un lien magique (aucun mot de passe n’est stocké par TradeLab).</p>
                <div className="settings-row">
                  <TextField
                    label="Adresse e-mail"
                    type="email"
                    value={email}
                    onValueChange={setEmail}
                    placeholder="vous@exemple.fr"
                    autoComplete="email"
                    className="settings-row__field"
                  />
                  <Button variant="filled" icon={Mail} loading={sendingMagic} onClick={() => void handleSendMagicLink()}>
                    Recevoir le lien magique
                  </Button>
                </div>
                {magicMessage ? <Callout tone="info">{magicMessage}</Callout> : null}
              </>
            ) : (
              <>
                <div className="sync-account">
                  <div>
                    <span className="muted small">Compte connecté</span>
                    <strong>{authEmail}</strong>
                  </div>
                  <Button variant="outlined" size="sm" icon={LogOut} onClick={() => void handleSignOut()}>Se déconnecter</Button>
                </div>
                <dl className="info-list">
                  <div><dt>Dernière synchronisation</dt><dd>{sync.lastSyncAt ? formatDateTime(sync.lastSyncAt) : 'Jamais'}</dd></div>
                  <div><dt>Dernière version distante</dt><dd>{sync.lastRemoteUpdatedAt ? formatDateTime(sync.lastRemoteUpdatedAt) : '—'}</dd></div>
                  <div><dt>Modification locale la plus récente</dt><dd>{formatDateTime(data.contentUpdatedAt)}</dd></div>
                  <div><dt>Connexion</dt><dd>{online ? 'En ligne' : 'Hors ligne — synchronisation en attente'}</dd></div>
                </dl>
                {sync.lastSyncError ? <Callout tone="error" title="Dernière erreur de synchronisation">{sync.lastSyncError}</Callout> : null}
                {syncMessage ? <Callout tone={syncMessage.includes('Conflit') || syncMessage.includes('erreur') ? 'warning' : 'info'}>{syncMessage}</Callout> : null}
                {sync.conflictBackup ? (
                  <Callout
                    tone="warning"
                    title="Conflit détecté : copie locale de sécurité conservée"
                    action={<Button variant="tonal" size="sm" onClick={() => void handleRestoreBackup()}>Restaurer ma copie locale</Button>}
                  >
                    Les versions locale ({formatDateTime(sync.conflictBackup.localUpdatedAt)}) et distante ({formatDateTime(sync.conflictBackup.remoteUpdatedAt)}) ont toutes deux changé. Choisissez « Envoyer la version locale » pour écraser le cloud, « Récupérer la version distante » pour l’appliquer (votre copie locale est conservée), ou restaurez la copie locale de sécurité enregistrée le {formatDateTime(sync.conflictBackup.savedAt)}.
                  </Callout>
                ) : null}
                <div className="settings-sync-actions">
                  <Button variant="filled" icon={RefreshCw} loading={syncBusy} onClick={() => void runSync('auto')}>Synchroniser maintenant</Button>
                  <Button variant="tonal" icon={CloudUpload} loading={syncBusy} onClick={() => void runSync('push')}>Envoyer la version locale</Button>
                  <Button variant="tonal" icon={CloudDownload} loading={syncBusy} onClick={() => setConfirmPull(true)}>Récupérer la version distante</Button>
                </div>
                <p className="field__hint">
                  En mode automatique, TradeLab compare les dates de modification : il envoie si seul le local a changé, récupère si seul le distant a changé, et demande votre choix en cas de conflit. Une copie locale de sécurité est toujours conservée avant d’appliquer une version distante.
                </p>
              </>
            )}
          </Card>

          {/* À propos */}
          <Card variant="filled" className="settings-card settings-about" id="settings-about" hidden={activeSection !== 'about'} role="tabpanel">
            <div className="settings-about__head">
              <BrandMark size={56} />
              <div>
                <h2 className="card-title">{APP_NAME} <span className="muted">v{APP_VERSION}</span></h2>
                <p className="muted small">Apprendre le trading, s’entraîner sans argent réel et suivre sa progression.</p>
              </div>
            </div>
            <div className="settings-about__pills">
              <span className="meta-pill"><Smartphone size={14} aria-hidden /> PWA installable (Android, ordinateur)</span>
              <span className="meta-pill"><ShieldCheck size={14} aria-hidden /> Fonctionne sans service externe</span>
              <span className="meta-pill"><Database size={14} aria-hidden /> Données locales IndexedDB</span>
            </div>
            <Callout tone="info" title="Avertissement">
              {DISCLAIMER_TEXT}
            </Callout>
            <div className="settings-about__links">
              <a className="btn btn--outlined" href={APP_REPO_URL} target="_blank" rel="noreferrer noopener">
                <Code size={18} aria-hidden />
                <span className="btn__label">Code source GitHub</span>
                <ExternalLink size={15} aria-hidden />
              </a>
              <span className="muted small">Version {APP_VERSION} · React, TypeScript, Vite, Material You</span>
            </div>
            <details className="settings-credits">
              <summary>Technologies et licences</summary>
              <p className="muted small">
                TradeLab utilise React, TypeScript, Vite, Motion, Recharts, Lucide, decimal.js, idb, Supabase JS, vite-plugin-pwa et Capacitor pour l’application Android. Les données de démonstration sont générées localement et ne proviennent d’aucun marché réel. TradeCoach s’appuie sur une base pédagogique locale ; aucune IA payante n’est requise.
              </p>
            </details>
          </Card>
        </div>
      </div>

      {/* Confirmations */}
      <ConfirmDialog
        open={confirmCurrency}
        title={`Passer le portefeuille en ${currencyChoice} ?`}
        message={`Le portefeuille virtuel sera réinitialisé avec un capital initial de ${formatMoney(data.portfolio.initialCapital, data.portfolio.currency)} converti en montant numérique identique (${data.portfolio.initialCapital} ${currencyChoice}). Les positions, transactions, le journal et l’historique de performance seront effacés. La progression Academy et vos favoris sont conservés.`}
        confirmLabel={`Changer pour ${currencyChoice}`}
        cancelLabel="Annuler"
        tone="danger"
        onCancel={() => {
          setConfirmCurrency(false);
          setCurrencyChoice(data.settings.currency);
        }}
        onConfirm={handleCurrencyConfirm}
      />

      <ConfirmDialog
        open={Boolean(pendingImport)}
        title="Remplacer vos données locales par cette sauvegarde ?"
        message={
          pendingImport
            ? `Fichier : ${pendingImport.fileName}${pendingImport.file.ok ? ` · exporté le ${formatDateTime(pendingImport.file.backup.exportedAt)} avec TradeLab v${pendingImport.file.backup.appVersion}` : ''}. Toutes les données actuelles de cet appareil (portefeuille, journal, favoris, leçons, conversation, préférences) seront remplacées. Cette action est irréversible.`
            : ''
        }
        confirmLabel="Importer et remplacer"
        cancelLabel="Annuler"
        tone="danger"
        onCancel={() => setPendingImport(null)}
        onConfirm={handleImportConfirm}
      />

      <ConfirmDialog
        open={confirmReset === 'portfolio'}
        title="Réinitialiser le portefeuille virtuel ?"
        message="Le solde revient au capital initial. Toutes les positions, transactions, notes de journal et l’historique de performance seront effacés. La formation et les favoris sont conservés."
        confirmLabel="Réinitialiser le portefeuille"
        cancelLabel="Annuler"
        tone="danger"
        onCancel={() => setConfirmReset(null)}
        onConfirm={() => void handleResetConfirm()}
      />
      <ConfirmDialog
        open={confirmReset === 'academy'}
        title="Réinitialiser la formation ?"
        message="Toutes les leçons terminées, scores de quiz et badges obtenus seront effacés. Le journal et le portefeuille ne sont pas modifiés."
        confirmLabel="Réinitialiser la formation"
        cancelLabel="Annuler"
        tone="danger"
        onCancel={() => setConfirmReset(null)}
        onConfirm={() => void handleResetConfirm()}
      />
      <ConfirmDialog
        open={confirmReset === 'app'}
        title="Réinitialiser toute l’application ?"
        message="Toutes les données locales seront supprimées : portefeuille, transactions, journal, favoris, progression Academy, conversation TradeCoach, préférences et sauvegardes locales de synchronisation. L’onboarding s’affichera à nouveau. Exportez votre JSON avant si nécessaire."
        confirmLabel="Tout effacer et recommencer"
        cancelLabel="Annuler"
        tone="danger"
        onCancel={() => setConfirmReset(null)}
        onConfirm={() => void handleResetConfirm()}
      />

      <ConfirmDialog
        open={confirmPull}
        title="Récupérer la version distante ?"
        message="La sauvegarde cloud remplacera les données de cet appareil. Une copie locale de sécurité de votre version actuelle sera enregistrée avant l’application, afin de pouvoir la restaurer en cas d’erreur."
        confirmLabel="Récupérer la version distante"
        cancelLabel="Annuler"
        tone="primary"
        onCancel={() => setConfirmPull(false)}
        onConfirm={() => void runSync('pull')}
      />
    </div>
  );
}
