import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Bell,
  BookOpen,
  Cloud,
  CloudOff,
  Compass,
  GraduationCap,
  Home,
  MessageCircle,
  RefreshCw,
  Settings,
  Sparkles,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { AppProvider, useApp } from './state/AppContext';
import { UIProvider, useUI } from './state/UIContext';
import { MarketDataProvider, useMarketData } from './services/market/MarketDataContext';
import { buildMaterialScheme, applySchemeToDocument } from './theme/scheme';
import { assetRoute, lessonRoute, navigate, parseRoute, routeTitle, settingsRoute, tabOf, useRoute, type Route, type TabRouteName } from './router';
import { useDerivedNotifications } from './hooks/useNotifications';
import { useScrollReveal } from './hooks/useScrollReveal';
import { usePullToRefresh, useTabSwipe } from './hooks/useNativeGestures';
import { haptic, setHapticsEnabled } from './services/native';
import { stepTab } from './services/gestures';
import { syncAppBadge } from './services/device';
import { PwaManager } from './components/PwaManager';
import { PullRefreshIndicator } from './components/PullRefreshIndicator';
import { OfflineBar } from './components/OfflineBar';
import { OnboardingPage } from './pages/Onboarding';
import { HomePage } from './pages/Home';
import { MarketsPage } from './pages/Markets';
import { AssetDetailPage } from './pages/AssetDetail';
import { SimulatorPage } from './pages/Simulator';
import { JournalPage } from './pages/Journal';
import { TransactionDetailPage } from './pages/TransactionDetail';
import { AcademyPage } from './pages/Academy';
import { LessonDetailPage } from './pages/LessonDetail';
import { CoachPage } from './pages/Coach';
import { SettingsPage } from './pages/Settings';
import { RiskMonitor } from './components/RiskMonitor';
import { SnapshotRecorder } from './components/SnapshotRecorder';
import { TradeTicket } from './components/TradeTicket';
import { NotificationsSheet } from './components/NotificationsSheet';
import { BrandMark, BrandWordmark } from './components/Brand';
import { Avatar, Button, EmptyState, IconButton, SnackbarHost, cx } from './components/ui';

// ── Thème Material You + préférence d'animations ─────────────────────────────

function useResolvedTheme() {
  const { data } = useApp();
  const { theme, accentColor, motion: motionPref } = data.settings;
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : false,
  );
  const [systemReduced, setSystemReduced] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false,
  );

  useEffect(() => {
    const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onDark = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    const onMotion = (event: MediaQueryListEvent) => setSystemReduced(event.matches);
    darkQuery.addEventListener('change', onDark);
    motionQuery.addEventListener('change', onMotion);
    return () => {
      darkQuery.removeEventListener('change', onDark);
      motionQuery.removeEventListener('change', onMotion);
    };
  }, []);

  const isDark = theme === 'dark' || (theme === 'system' && systemDark);
  const reduced = motionPref === 'reduced' || (motionPref === 'system' && systemReduced);

  useEffect(() => {
    const scheme = buildMaterialScheme(accentColor, isDark);
    applySchemeToDocument(scheme);
  }, [accentColor, isDark]);

  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? 'reduced' : 'full';
  }, [reduced]);

  useEffect(() => {
    setHapticsEnabled(data.settings.hapticsEnabled);
  }, [data.settings.hapticsEnabled]);

  return { isDark, reduced };
}

function AppTheme({ children }: { children: ReactNode }) {
  const { reduced } = useResolvedTheme();
  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <div className="app-root" data-reduced={reduced ? 'true' : 'false'}>
        {children}
      </div>
    </MotionConfig>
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
        <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 240, damping: 18 }}>
          <BrandMark size={72} />
        </motion.div>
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
  { id: 'simulator', label: 'Simulateur', icon: Wallet },
  { id: 'journal', label: 'Journal', icon: BookOpen },
  { id: 'academy', label: 'Academy', icon: GraduationCap },
];

function activeTabForRoute(route: Route): TabRouteName | null {
  const tab = tabOf(route);
  if (tab) return tab;
  if (route.name === 'asset') return route.from ?? 'markets';
  if (route.name === 'transaction') return 'journal';
  if (route.name === 'lesson' || route.name === 'coach') return 'academy';
  return null;
}

function backTarget(route: Route): string {
  switch (route.name) {
    case 'asset':
      return route.from ? `/${route.from}` : '/markets';
    case 'transaction':
      return '/journal';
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

function ScrollProgress({ refreshKey, hidden }: { refreshKey: string; hidden?: boolean }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const settle = window.setTimeout(update, 350);
    // La hauteur du document change quand un onglet se remplit ou qu'un chargement se termine.
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => schedule())
        : null;
    resizeObserver?.observe(document.body);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.clearTimeout(settle);
      resizeObserver?.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [refreshKey]);

  if (hidden) return null;
  return (
    <div className="scroll-progress" aria-hidden>
      <motion.span
        className="scroll-progress__bar"
        style={{ transformOrigin: 'left center' }}
        animate={{ scaleX: progress }}
        transition={{ duration: 0.12, ease: 'linear' }}
      />
    </div>
  );
}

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
  const { providerInfo, ready, refreshQuotes } = useMarketData();
  const { showToast } = useUI();
  const route = useRoute();
  const { unreadCount } = useDerivedNotifications();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [visitedTabs, setVisitedTabs] = useState<TabRouteName[]>(() => {
    const initial = activeTabForRoute(parseRoute(typeof window !== 'undefined' ? window.location.hash : '#/home'));
    return initial ? [initial] : [];
  });
  const mainRef = useRef<HTMLElement>(null);

  const activeTab = tabOf(route);
  const highlightedTab = activeTabForRoute(route);
  const isDetail = activeTab === null;
  const previousTabRef = useRef<TabRouteName | null>(activeTab);
  const animatedTabRef = useRef<TabRouteName | null>(activeTab);
  const routeRevealKey = `${route.name}-${'id' in route ? route.id : ''}-${'lessonId' in route ? route.lessonId ?? '' : ''}-${'section' in route ? route.section ?? '' : ''}`;
  useScrollReveal(mainRef, routeRevealKey);

  // Animation de changement d'onglet : glissement directionnel + fondu + léger flou, contenu en cascade.
  useEffect(() => {
    if (!activeTab) return;
    // Un onglet visité pour la première fois n'est monté qu'au rendu suivant (visitedTabs).
    if (!visitedTabs.includes(activeTab)) return;
    const previous = previousTabRef.current;
    if (previous === activeTab && animatedTabRef.current === activeTab) return;
    previousTabRef.current = activeTab;
    animatedTabRef.current = activeTab;
    if (!previous || previous === activeTab) return;
    if (document.documentElement.dataset.motion === 'reduced') return;
    const panel = mainRef.current?.querySelector<HTMLElement>('.tab-panel.is-active');
    if (!panel || typeof panel.animate !== 'function') return;
    const fromIndex = NAV_ITEMS.findIndex((item) => item.id === previous);
    const toIndex = NAV_ITEMS.findIndex((item) => item.id === activeTab);
    const direction = toIndex < fromIndex ? -1 : 1;
    panel.getAnimations().forEach((animation) => animation.cancel());
    panel.animate(
      [
        { opacity: 0, transform: `translate3d(${direction * 40}px, 8px, 0) scale(0.985)`, filter: 'blur(7px)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)', filter: 'blur(0px)' },
      ],
      { duration: 470, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
    );
    const sections = Array.from(panel.querySelectorAll<HTMLElement>('.page > *')).slice(0, 7);
    sections.forEach((section, index) => {
      if (typeof section.animate !== 'function') return;
      section.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 20px, 0)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' },
        ],
        { duration: 430, delay: 70 + index * 45, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'backwards' },
      );
    });
  }, [activeTab, visitedTabs]);

  useEffect(() => {
    if (activeTab && !visitedTabs.includes(activeTab)) {
      setVisitedTabs((previous) => [...previous, activeTab]);
    }
  }, [activeTab, visitedTabs]);

  // Remonte en haut de page lors d'un changement de route.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route.name, route.name === 'asset' ? route.id : route.name === 'lesson' ? route.id : route.name === 'transaction' ? route.id : '']);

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
  const pullRefreshEnabled = activeTab === 'home' || activeTab === 'markets' || activeTab === 'simulator';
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
  const showDemoBadge = ready && providerInfo.isDemo;
  const showLiveBadge = ready && !providerInfo.isDemo;

  // Effet ripple Material You sur tous les boutons de l'application.
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (document.documentElement.dataset.motion === 'reduced') return;
      const origin = event.target instanceof Element ? event.target : null;
      const target = origin?.closest<HTMLElement>('button, [data-ripple]');
      if (!target || (target instanceof HTMLButtonElement && target.disabled) || target.getAttribute('aria-disabled') === 'true') return;
      // Les nœuds du parcours Academy ont déjà leur propre animation et un halo débordant.
      if (target.classList.contains('duo-node')) return;
      const rect = target.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const size = Math.max(rect.width, rect.height) * 2.2;
      const ripple = document.createElement('span');
      ripple.className = 'tl-ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
      target.classList.add('tl-ripple-host');
      target.appendChild(ripple);
      const cleanup = () => ripple.remove();
      ripple.addEventListener('animationend', cleanup, { once: true });
      window.setTimeout(cleanup, 800);
    };
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  const detailContent = (() => {
    switch (route.name) {
      case 'asset':
        return <AssetDetailPage key={route.id} assetId={route.id} from={route.from} />;
      case 'transaction':
        return <TransactionDetailPage key={route.id} transactionId={route.id} />;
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
      <ScrollProgress refreshKey={routeRevealKey} hidden={route.name === 'lesson'} />
      <PullRefreshIndicator distance={pullRefreshDistance} refreshing={pullRefreshing} />
      {/* Navigation latérale flottante (tablette / ordinateur) */}
      <motion.aside
        className="nav-rail"
        aria-label="Navigation principale"
        initial={{ x: -90, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 240, damping: 26 }}
      >
        <motion.button
          type="button"
          className="nav-rail__brand"
          onClick={() => navigate('/home')}
          aria-label="TradeLab — Accueil"
          whileTap={{ scale: 0.88, rotate: -8 }}
        >
          <BrandMark size={42} />
        </motion.button>
        <nav className="nav-rail__nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = highlightedTab === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                className={cx('nav-rail__item', active && 'is-active')}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  haptic('tap');
                  navigate(`/${item.id}`);
                }}
                whileTap={{ scale: 0.9 }}
              >
                <span className="nav-rail__pill" aria-hidden>
                  {active ? (
                    <motion.span
                      layoutId="rail-active-pill"
                      className="nav-indicator"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    />
                  ) : null}
                  <motion.span
                    className="nav-rail__icon"
                    animate={
                      active
                        ? { scale: 1.14, y: -1, rotate: [0, -12, 10, 0] }
                        : { scale: 1, y: 0, rotate: 0 }
                    }
                    transition={{ type: 'spring', stiffness: 480, damping: 16 }}
                  >
                    <Icon size={22} strokeWidth={active ? 2.6 : 2} />
                  </motion.span>
                </span>
                <span className="nav-rail__label">{item.label}</span>
              </motion.button>
            );
          })}
        </nav>
        <div className="nav-rail__foot">
          <motion.button
            type="button"
            className={cx('nav-rail__item nav-rail__item--small', route.name === 'coach' && 'is-active')}
            onClick={() => navigate('/academy/coach')}
            whileTap={{ scale: 0.9 }}
          >
            <span className="nav-rail__pill" aria-hidden>
              {route.name === 'coach' ? (
                <motion.span layoutId="rail-active-pill" className="nav-indicator" transition={{ type: 'spring', stiffness: 460, damping: 34 }} />
              ) : null}
              <motion.span className="nav-rail__icon" animate={{ rotate: route.name === 'coach' ? [0, -14, 14, 0] : 0, scale: route.name === 'coach' ? 1.12 : 1 }}>
                <Sparkles size={20} />
              </motion.span>
            </span>
            <span className="nav-rail__label">Coach</span>
          </motion.button>
          <motion.button
            type="button"
            className={cx('nav-rail__item nav-rail__item--small', route.name === 'settings' && 'is-active')}
            onClick={() => navigate('/settings')}
            whileTap={{ scale: 0.9 }}
          >
            <span className="nav-rail__pill" aria-hidden>
              {route.name === 'settings' ? (
                <motion.span layoutId="rail-active-pill" className="nav-indicator" transition={{ type: 'spring', stiffness: 460, damping: 34 }} />
              ) : null}
              <motion.span className="nav-rail__icon" animate={{ rotate: route.name === 'settings' ? 90 : 0, scale: route.name === 'settings' ? 1.12 : 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
                <Settings size={20} />
              </motion.span>
            </span>
            <span className="nav-rail__label">Réglages</span>
          </motion.button>
        </div>
      </motion.aside>

      <div className="app-body">
        {/* Barre supérieure */}
        <header className="topbar">
          <div className="topbar__left">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${isDetail ? 'detail' : 'page'}-${route.name}-${'id' in route ? route.id : ''}`}
                className="topbar__left"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
              >
                {isDetail ? (
                  <>
                    <IconButton label="Retour" icon={ArrowLeft} onClick={() => navigate(backTarget(route))} />
                    <span className="topbar__title">{routeTitle(route)}</span>
                  </>
                ) : (
                  <>
                    <span className="topbar__brand-mobile">
                      <BrandWordmark compact />
                    </span>
                    <span className="topbar__title topbar__title--page">{routeTitle(route)}</span>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="topbar__right">
            {showDemoBadge ? (
              <span className="topbar__demo" title={providerInfo.detail}>
                <span className="topbar__demo-dot" aria-hidden />
                DONNÉES SIMULÉES
              </span>
            ) : null}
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

        <main id="main" className="app-main" ref={mainRef}>
          {/* Pages d'onglets conservées montées pour préserver leur état */}
          {visitedTabs.map((tab) => (
            <div key={tab} className={cx('tab-panel', activeTab === tab && 'is-active')} hidden={activeTab !== tab}>
              {tab === 'home' ? <HomePage /> : null}
              {tab === 'markets' ? <MarketsPage /> : null}
              {tab === 'simulator' ? <SimulatorPage /> : null}
              {tab === 'journal' ? <JournalPage /> : null}
              {tab === 'academy' ? <AcademyPage /> : null}
            </div>
          ))}
          {isDetail ? (
            <motion.div
              key={`detail-${route.name}-${'id' in route ? route.id : ''}-${'section' in route ? route.section ?? '' : ''}-${'lessonId' in route ? route.lessonId ?? '' : ''}`}
              className="detail-panel"
              initial={{ opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30, mass: 0.8 }}
            >
              {detailContent}
            </motion.div>
          ) : null}
        </main>
      </div>

      {/* Navigation inférieure flottante (mobile) */}
      <motion.nav
        className="bottom-nav"
        aria-label="Navigation principale"
        initial={{ y: 90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26, delay: 0.08 }}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = highlightedTab === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              className={cx('bottom-nav__item', active && 'is-active')}
              aria-current={active ? 'page' : undefined}
              onClick={() => {
                haptic('tap');
                navigate(`/${item.id}`);
              }}
              whileTap={{ scale: 0.86 }}
              transition={{ type: 'spring', stiffness: 500, damping: 22 }}
            >
              <span className="bottom-nav__pill" aria-hidden>
                {active ? (
                  <motion.span
                    layoutId="bottom-active-pill"
                    className="nav-indicator"
                    transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                  />
                ) : null}
                <motion.span
                  className="bottom-nav__icon"
                  animate={
                    active
                      ? { scale: [1, 1.28, 1.12], y: [0, -5, -2], rotate: [0, -12, 8, 0] }
                      : { scale: 1, y: 0, rotate: 0 }
                  }
                  transition={{ duration: 0.5, ease: [0.2, 0, 0, 1] }}
                >
                  <Icon size={21} strokeWidth={active ? 2.6 : 2} />
                </motion.span>
              </span>
              <motion.span
                className="bottom-nav__label"
                animate={{ opacity: active ? 1 : 0.8, scale: active ? 1.04 : 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
              >
                {item.label}
              </motion.span>
            </motion.button>
          );
        })}
      </motion.nav>

      {/* Éléments globaux */}
      <PwaManager />
      <RiskMonitor />
      <SnapshotRecorder />
      <TradeTicket />
      <NotificationsSheet open={notificationsOpen} onClose={() => setNotificationsOpen(false)} />
      <SnackbarHost />
    </div>
  );
}

function AppRoot() {
  const { hydrated, bootError, retryHydrate, data } = useApp();
  if (!hydrated) return <BootScreen error={bootError} onRetry={retryHydrate} />;
  if (!data.settings.onboardingCompleted) return <OnboardingPage />;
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
