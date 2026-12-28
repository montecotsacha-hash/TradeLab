import { Activity, Suspense, lazy, useEffect, useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Bell,
  Cloud,
  CloudOff,
  Compass,
  GraduationCap,
  Home,
  MessageCircle,
  NotebookPen,
  RefreshCw,
  Settings,
  type LucideIcon,
} from 'lucide-react';
import { AppProvider, useApp } from './state/AppContext';
import { UIProvider, useUI } from './state/UIContext';
import { MarketDataProvider, useMarketActions, useMarketStatus } from './services/market/MarketDataContext';
import { buildMaterialScheme, applySchemeToDocument } from './theme/scheme';
import { assetRoute, lessonRoute, navigate, parseRoute, routeTitle, settingsRoute, tabOf, useRoute, type Route, type TabRouteName } from './router';
import { useDerivedNotifications } from './hooks/useNotifications';
import { usePullToRefresh, useTabSwipe } from './hooks/useNativeGestures';
import { haptic, setHapticsEnabled } from './services/native';
import { stepTab } from './services/gestures';
import { syncAppBadge } from './services/device';
import { AppMotionContext } from './services/motion';
import { PwaManager } from './components/PwaManager';
import { AppUpdateManager } from './components/AppUpdateManager';
import { PullRefreshIndicator } from './components/PullRefreshIndicator';
import { OfflineBar } from './components/OfflineBar';
import { HomePage } from './pages/Home';
import { NotificationsSheet } from './components/NotificationsSheet';
import { BrandMark } from './components/Brand';
import { Avatar, Button, EmptyState, IconButton, SnackbarHost, cx } from './components/ui';

// ── Pages chargées à la demande (chaque page = un fichier séparé) ────────────
// L'accueil est inclus dans le bundle principal pour un premier affichage immédiat ;
// les autres écrans (Marchés, Academy, leçons, Coach, Réglages…) ne sont téléchargés
// qu'à leur première ouverture.
const MarketsPage = lazy(() => import('./pages/Markets').then((module) => ({ default: module.MarketsPage })));
const AssetDetailPage = lazy(() => import('./pages/AssetDetail').then((module) => ({ default: module.AssetDetailPage })));
const AcademyPage = lazy(() => import('./pages/Academy').then((module) => ({ default: module.AcademyPage })));
const JournalPage = lazy(() => import('./pages/Journal').then((module) => ({ default: module.JournalPage })));
const LessonDetailPage = lazy(() => import('./pages/LessonDetail').then((module) => ({ default: module.LessonDetailPage })));
const CoachPage = lazy(() => import('./pages/Coach').then((module) => ({ default: module.CoachPage })));
const SettingsPage = lazy(() => import('./pages/Settings').then((module) => ({ default: module.SettingsPage })));
const OnboardingPage = lazy(() => import('./pages/Onboarding').then((module) => ({ default: module.OnboardingPage })));

function PageLoader({ label = 'Chargement…' }: { label?: string }) {
  return (
    <div className="page page-loader" role="status" aria-live="polite">
      <span className="page-loader__spinner" aria-hidden />
      <span className="muted small">{label}</span>
    </div>
  );
}

// ── Thème Material You + préférence d'animations ─────────────────────────────

function useResolvedTheme() {
  const { data } = useApp();
  const { accentColor, motion: motionPref } = data.settings;
  const [systemReduced, setSystemReduced] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false,
  );

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = (event: MediaQueryListEvent) => setSystemReduced(event.matches);
    motionQuery.addEventListener('change', onMotion);
    return () => motionQuery.removeEventListener('change', onMotion);
  }, []);

  const reduced = motionPref === 'reduced' || (motionPref === 'system' && systemReduced);

  // Thème clair Material You uniquement : la palette est recalculée à partir de la couleur d’accent.
  useEffect(() => {
    applySchemeToDocument(buildMaterialScheme(accentColor, false));
  }, [accentColor]);

  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? 'reduced' : 'full';
  }, [reduced]);

  useEffect(() => {
    setHapticsEnabled(data.settings.hapticsEnabled);
  }, [data.settings.hapticsEnabled]);

  return { reduced };
}

function AppTheme({ children }: { children: ReactNode }) {
  const { reduced } = useResolvedTheme();
  return (
    /* Le réglage d'animations de TradeLab est la seule source de vérité pour les composants. */
    <AppMotionContext.Provider value={reduced}>
      <div className="app-root" data-reduced={reduced ? 'true' : 'false'}>
        {children}
      </div>
    </AppMotionContext.Provider>
  );
}

// ── Écran de démarrage / erreur ──────────────────────────────────────────────

function BootScreen({ error, onRetry }: { error: string | null; onRetry: () => void }) {
  if (error) {
    return (
      <div className="boot-screen">
        <div className="boot-screen__card">
          <BrandMark size={64} />
          <h1>Impossible de démarrer TradeLab</h1>
          <p role="alert">{error}</p>
          <Button variant="filled" icon={RefreshCw} onClick={onRetry}>
            Réessayer
          </Button>
          <p className="muted small">Si le problème persiste, vérifiez que le stockage local (IndexedDB) n’est pas bloqué par le navigateur ou en navigation privée.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="boot-screen" role="status" aria-live="polite">
      <div className="boot-screen__card">
        <div className="boot-screen__mark">
          <BrandMark size={72} />
        </div>
        <h1>TradeLab</h1>
        <p className="muted">Chargement de vos données locales…</p>
        <span className="boot-screen__loader" aria-hidden />
      </div>
    </div>
  );
}

// ── Navigation ───────────────────────────────────────────────────────────────

interface NavItem {
  id: TabRouteName;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Accueil', icon: Home },
  { id: 'markets', label: 'Marchés', icon: BarChart3 },
  { id: 'academy', label: 'Academy', icon: GraduationCap },
  { id: 'journal', label: 'Journal', icon: NotebookPen },
];

function activeTabForRoute(route: Route): TabRouteName | null {
  const tab = tabOf(route);
  if (tab) return tab;
  if (route.name === 'asset') return route.from ?? 'markets';
  if (route.name === 'lesson' || route.name === 'coach') return 'academy';
  return null;
}

function backTarget(route: Route): string {
  switch (route.name) {
    case 'asset':
      return route.from ? `/${route.from}` : '/markets';
    case 'lesson':
      return '/academy';
    case 'coach':
      return route.lessonId ? lessonRoute(route.lessonId) : '/academy';
    case 'settings':
      return '/home';
    default:
      return '/home';
  }
}

function SyncIndicator() {
  const { sync, syncConfigured, authEmail, syncBusy } = useApp();
  const label = !syncConfigured
    ? 'Local'
    : syncBusy
      ? 'Synchro…'
      : sync.lastSyncError
        ? 'Erreur sync'
        : authEmail
          ? sync.lastSyncAt
            ? 'Synchronisé'
            : 'Connecté'
          : 'Cloud inactif';
  const Icon = !syncConfigured || (!authEmail && syncConfigured) ? CloudOff : sync.lastSyncError ? AlertTriangle : syncBusy ? RefreshCw : Cloud;
  return (
    <button
      type="button"
      className={cx('sync-pill', syncConfigured && sync.lastSyncError && 'sync-pill--error')}
      onClick={() => navigate(settingsRoute('sync'))}
      title={syncConfigured ? `${label} — gérer la synchronisation` : 'Données stockées localement sur cet appareil — gérer la synchronisation'}
      aria-label={`Synchronisation : ${label}`}
    >
      <Icon size={16} className={cx(syncBusy && 'spin')} aria-hidden />
      <span className="sync-pill__label">{label}</span>
    </button>
  );
}

// ── Coque de l'application ───────────────────────────────────────────────────

function NotFoundPage() {
  return (
    <div className="page">
      <EmptyState
        icon={Compass}
        title="Page introuvable"
        description="Cette adresse ne correspond à aucune section de TradeLab."
        action={<Button variant="filled" icon={Home} onClick={() => navigate('/home')}>Retour à l’accueil</Button>}
      />
    </div>
  );
}

function AppShell() {
  const { data, hydrated } = useApp();
  const { providerInfo, ready } = useMarketStatus();
  const { refreshQuotes } = useMarketActions();
  const { showToast } = useUI();
  const route = useRoute();
  const { unreadCount } = useDerivedNotifications();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [visitedTabs, setVisitedTabs] = useState<TabRouteName[]>(() => {
    const initial = activeTabForRoute(parseRoute(typeof window !== 'undefined' ? window.location.hash : '#/home'));
    return initial ? [initial] : [];
  });

  const activeTab = tabOf(route);
  const highlightedTab = activeTabForRoute(route);
  const isDetail = activeTab === null;

  useEffect(() => {
    if (activeTab && !visitedTabs.includes(activeTab)) {
      setVisitedTabs((previous) => [...previous, activeTab]);
    }
  }, [activeTab, visitedTabs]);

  // Remonte en haut de page lors d'un changement de route (sans animation pour éviter les sauts).
  useEffect(() => {
    if (window.scrollY !== 0) window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route.name, route.name === 'asset' ? route.id : route.name === 'lesson' ? route.id : '']);

  useEffect(() => {
    document.title = `${routeTitle(route)} · TradeLab`;
  }, [route]);

  useEffect(() => {
    if (!hydrated) return;
    // S'assure qu'une route valide est présente dans l'URL au premier lancement.
    if (!window.location.hash) window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/home`);
  }, [hydrated]);

  // Badge de l'icône de l'application : nombre de notifications non lues (Badging API).
  useEffect(() => {
    void syncAppBadge(unreadCount);
  }, [unreadCount]);

  // Gestes natifs : tirer vers le bas pour actualiser les cours, balayer pour changer d'onglet.
  const pullRefreshEnabled = activeTab === 'home' || activeTab === 'markets';
  const { distance: pullRefreshDistance, refreshing: pullRefreshing } = usePullToRefresh({
    enabled: pullRefreshEnabled,
    onRefresh: async () => {
      await refreshQuotes();
      showToast('Cours actualisés.', 'success');
    },
    onComplete: () => haptic('success'),
  });
  useTabSwipe({
    enabled: activeTab !== null,
    onSwipe: (direction) => {
      if (!activeTab) return;
      const currentIndex = NAV_ITEMS.findIndex((item) => item.id === activeTab);
      const nextIndex = stepTab(currentIndex, direction, NAV_ITEMS.length);
      if (nextIndex === null) return;
      haptic('tap');
      navigate(`/${NAV_ITEMS[nextIndex].id}`);
    },
  });

  const displayName = data.settings.name.trim() || 'Profil';
  const showLiveBadge = ready && providerInfo.kind === 'live';

  const detailContent = (() => {
    switch (route.name) {
      case 'asset':
        return <AssetDetailPage key={route.id} assetId={route.id} from={route.from} />;
      case 'lesson':
        return <LessonDetailPage key={route.id} lessonId={route.id} />;
      case 'coach':
        return <CoachPage key={route.lessonId ?? 'all'} lessonId={route.lessonId} draft={route.draft} />;
      case 'settings':
        return <SettingsPage section={route.section} />;
      case 'not-found':
        return <NotFoundPage />;
      default:
        return null;
    }
  })();

  return (
    <div className={cx('app-shell', route.name === 'lesson' && 'app-shell--immersive')}>
      <PullRefreshIndicator distance={pullRefreshDistance} refreshing={pullRefreshing} />
      {/* Navigation latérale (tablette / ordinateur) */}
      <aside className="nav-rail" aria-label="Navigation principale">
        <button
          type="button"
          className="nav-rail__brand"
          onClick={() => navigate('/home')}
          aria-label="TradeLab — Accueil"
        >
          <BrandMark size={42} />
        </button>
        <nav className="nav-rail__nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = highlightedTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={cx('nav-rail__item', active && 'is-active')}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  haptic('tap');
                  navigate(`/${item.id}`);
                }}
              >
                <span className="nav-rail__pill" aria-hidden>
                  {active ? <span className="nav-indicator" /> : null}
                  <span className="nav-rail__icon">
                    <Icon size={22} strokeWidth={active ? 2.4 : 2} />
                  </span>
                </span>
                <span className="nav-rail__label">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="nav-rail__foot">
          <button
            type="button"
            className={cx('nav-rail__item nav-rail__item--small', route.name === 'coach' && 'is-active')}
            onClick={() => navigate('/academy/coach')}
          >
            <span className="nav-rail__pill" aria-hidden>
              <span className="nav-rail__icon"><MessageCircle size={20} /></span>
            </span>
            <span className="nav-rail__label">Coach</span>
          </button>
          <button
            type="button"
            className={cx('nav-rail__item nav-rail__item--small', route.name === 'settings' && 'is-active')}
            onClick={() => navigate('/settings')}
          >
            <span className="nav-rail__pill" aria-hidden>
              <span className="nav-rail__icon"><Settings size={20} /></span>
            </span>
            <span className="nav-rail__label">Réglages</span>
          </button>
        </div>
      </aside>

      <div className="app-body">
        {/* Barre supérieure */}
        <header className="topbar">
          <div className="topbar__left">
            {isDetail ? (
              <>
                <IconButton label="Retour" icon={ArrowLeft} onClick={() => navigate(backTarget(route))} />
                <span className="topbar__title">{routeTitle(route)}</span>
              </>
            ) : (
              <span className="topbar__title topbar__title--page">{routeTitle(route)}</span>
            )}
          </div>
          <div className="topbar__right">
            {showLiveBadge ? (
              <span className="topbar__live" title={providerInfo.detail}>
                <span className="topbar__live-dot" aria-hidden />
                <span className="topbar__live-text">
                  {providerInfo.label === 'Crypto & Forex réels' ? 'CRYPTO · FOREX' : 'COTATIONS RÉELLES'}
                </span>
              </span>
            ) : null}
            <SyncIndicator />
            <span className="topbar__bell-wrap">
              <IconButton label={unreadCount > 0 ? `Notifications (${unreadCount} non lue${unreadCount > 1 ? 's' : ''})` : 'Notifications'} icon={Bell} onClick={() => setNotificationsOpen(true)} />
              {unreadCount > 0 ? <span className="topbar__badge num" aria-hidden>{unreadCount > 9 ? '9+' : unreadCount}</span> : null}
            </span>
            <button type="button" className="topbar__profile" onClick={() => navigate('/settings')} aria-label="Ouvrir le profil et les paramètres" title="Profil et paramètres">
              <Avatar name={displayName} size={36} />
            </button>
          </div>
        </header>

        <OfflineBar />

        <main id="main" className="app-main">
          {/* Onglets conservés montés (état préservé) mais mis en veille par <Activity> :
              un onglet caché ne se re-rend plus et ne lance plus ses effets. */}
          {visitedTabs.map((tab) => {
            const active = activeTab === tab;
            return (
              <Activity key={tab} mode={active ? 'visible' : 'hidden'}>
                <div className={cx('tab-panel', active && 'is-active')}>
                  <Suspense fallback={<PageLoader />}>
                    {tab === 'home' ? <HomePage /> : null}
                    {tab === 'markets' ? <MarketsPage /> : null}
                    {tab === 'academy' ? <AcademyPage /> : null}
                    {tab === 'journal' ? <JournalPage /> : null}
                  </Suspense>
                </div>
              </Activity>
            );
          })}
          {isDetail ? (
            <div
              key={`detail-${route.name}-${'id' in route ? route.id : ''}-${'lessonId' in route ? route.lessonId ?? '' : ''}`}
              className="detail-panel"
            >
              <Suspense fallback={<PageLoader />}>{detailContent}</Suspense>
            </div>
          ) : null}
        </main>
      </div>

      {/* Navigation inférieure flottante (mobile) */}
      <nav
        className="bottom-nav"
        aria-label="Navigation principale"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = highlightedTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={cx('bottom-nav__item', active && 'is-active')}
              aria-current={active ? 'page' : undefined}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                haptic('tap');
                navigate(`/${item.id}`);
              }}
            >
              <span className="bottom-nav__pill" aria-hidden>
                {active ? <span className="bottom-nav__indicator" /> : null}
                <span className="bottom-nav__icon">
                  <Icon size={21} strokeWidth={active ? 2.4 : 2} />
                </span>
              </span>
              <span className="bottom-nav__label">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Éléments globaux */}
      <PwaManager />
      <AppUpdateManager />
      <NotificationsSheet open={notificationsOpen} onClose={() => setNotificationsOpen(false)} />
      <SnackbarHost />
    </div>
  );
}

function AppRoot() {
  const { hydrated, bootError, retryHydrate, data } = useApp();
  if (!hydrated) return <BootScreen error={bootError} onRetry={retryHydrate} />;
  if (!data.settings.onboardingCompleted) {
    return (
      <Suspense fallback={<BootScreen error={null} onRetry={retryHydrate} />}>
        <OnboardingPage />
      </Suspense>
    );
  }
  return (
    <UIProvider>
      <MarketDataProvider>
        <AppShell />
      </MarketDataProvider>
    </UIProvider>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppTheme>
        <AppRoot />
      </AppTheme>
    </AppProvider>
  );
}
