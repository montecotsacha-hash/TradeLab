import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  GraduationCap,
  LineChart,
  Plus,
  RefreshCw,
  Sparkles,
  Star,
  TrendingUp,
  WifiOff,
  X,
} from 'lucide-react';
import { ASSETS, ASSET_MAP, categoryLabel } from '../data/assets';
import { getLesson } from '../data/course';
import { useApp } from '../state/AppContext';
import { useUI } from '../state/UIContext';
import { useMarketData } from '../services/market/MarketDataContext';
import { valuePortfolio } from '../domain/valuation';
import { getQuoteStatus } from '../domain/quotes';
import { getNextLesson, getOverallProgress, countEarnedBadges } from '../domain/academy';
import { getStreakSummary } from '../domain/streak';
import { formatDateLong, formatMoney, formatPercent, formatPrice, formatQuantity, formatRelativeTime, formatSignedMoney, formatTime } from '../domain/format';
import { navigate, assetRoute, lessonRoute, txRoute, settingsRoute } from '../router';
import { PriceChart, Sparkline } from '../components/charts';
import { InstallBanner } from '../components/InstallBanner';
import { AnimatedNumber, Avatar, Button, Callout, Card, DataBadge, EmptyState, IconButton, Overlay, Progress, Skeleton, cx } from '../components/ui';
import { formatNotificationTime } from '../hooks/useNotifications';

function defaultSimAssetId(favorites: string[], interestedMarkets: string[]): string {
  const fav = ASSETS.find((asset) => asset.simulatable && favorites.includes(asset.id));
  if (fav) return fav.id;
  const preferred = ASSETS.find((asset) => asset.simulatable && interestedMarkets.includes(asset.category));
  return preferred?.id ?? 'btc';
}

function HomeSkeleton() {
  return (
    <div className="page home-page" aria-label="Chargement de l’accueil">
      <div className="home-greeting">
        <div className="stack stack--xs">
          <Skeleton width={190} height={28} />
          <Skeleton width={240} height={16} />
        </div>
      </div>
      <Skeleton height={236} radius={30} />
      <div className="home-grid">
        <Skeleton height={200} radius={26} />
        <Skeleton height={200} radius={26} />
      </div>
      <Skeleton height={230} radius={26} />
    </div>
  );
}

function QuickAddFavorites({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, actions } = useApp();
  const { quotes, now, ensureQuotes } = useMarketData();
  const { showToast } = useUI();
  const suggestions = useMemo(() => {
    const byInterest = ASSETS.filter((asset) => data.settings.interestedMarkets.includes(asset.category));
    const rest = ASSETS.filter((asset) => !data.settings.interestedMarkets.includes(asset.category));
    return [...byInterest, ...rest].slice(0, 16);
  }, [data.settings.interestedMarkets]);

  useEffect(() => {
    if (open) void ensureQuotes(suggestions.map((asset) => asset.id));
  }, [open, suggestions, ensureQuotes]);

  return (
    <Overlay open={open} onClose={onClose} variant="sheet" size="md" title="Ajouter un actif aux favoris" description="Votre watchlist apparaît sur l’accueil avec le prix, la variation et une mini-tendance." headerIcon={Star}>
      <ul className="favorite-picker">
        {suggestions.map((asset) => {
          const selected = data.favorites.includes(asset.id);
          const quote = quotes[asset.id];
          const status = getQuoteStatus(quote, now);
          const change = quote?.changePercent;
          return (
            <li key={asset.id}>
              <button
                type="button"
                className={cx('favorite-picker__row', selected && 'is-selected')}
                onClick={() => {
                  const added = actions.toggleFavorite(asset.id);
                  showToast(added ? `${asset.name} ajouté aux favoris.` : `${asset.name} retiré des favoris.`, 'success');
                }}
                aria-pressed={selected}
              >
                <span className="asset-avatar" aria-hidden>{asset.symbol.slice(0, 3)}</span>
                <span className="favorite-picker__text">
                  <span className="favorite-picker__name">{asset.name}</span>
                  <span className="favorite-picker__meta">
                    {asset.symbol} · {categoryLabel(asset.category)}
                  </span>
                </span>
                <span className="favorite-picker__right">
                  {quote && status.usable ? (
                    <span className="num favorite-picker__price">
                      {formatPrice(quote.price, asset.currency, asset.precision)}
                      {change !== null && change !== undefined ? (
                        <span className={change >= 0 ? 'tone-positive' : 'tone-negative'}> {formatPercent(change, { signed: true })}</span>
                      ) : null}
                    </span>
                  ) : (
                    <span className="muted">Indisponible</span>
                  )}
                  <span className={cx('favorite-picker__star', selected && 'is-selected')} aria-hidden>
                    <Star size={18} fill={selected ? 'currentColor' : 'none'} />
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="field__hint">Touchez un actif pour l’ajouter ou le retirer. Vous pouvez gérer vos favoris depuis Marchés.</p>
    </Overlay>
  );
}

export function HomePage() {
  const { data, actions, sync, syncConfigured, storageWarning, hydrated } = useApp();
  const { ready, quotes, now, providerInfo, lastRefreshAt, fetchError, ensureQuotes, refreshQuotes, refreshing, quoteErrors } = useMarketData();
  const { openTicket, online, showToast } = useUI();
  const [favoriteOpen, setFavoriteOpen] = useState(false);
  const [refreshingHome, setRefreshingHome] = useState(false);

  const favorites = data.favorites;
  useEffect(() => {
    if (ready && favorites.length > 0) void ensureQuotes(favorites);
  }, [ready, favorites, ensureQuotes]);

  const view = useMemo(() => valuePortfolio(data, quotes, now), [data, quotes, now]);
  const overall = useMemo(() => getOverallProgress(data.lessonProgress), [data.lessonProgress]);
  const nextLesson = useMemo(() => getNextLesson(data.lessonProgress), [data.lessonProgress]);
  const streak = useMemo(() => getStreakSummary(data.streak), [data.streak]);
  const badges = useMemo(() => countEarnedBadges(data.lessonProgress), [data.lessonProgress]);
  const recentTransactions = data.transactions.slice(0, 5);
  const currency = data.portfolio.currency;
  const totalValue = Number(view.totalValue);
  const pnlTone = view.totalPnl === null ? 'neutral' : Number(view.totalPnl) > 0 ? 'positive' : Number(view.totalPnl) < 0 ? 'negative' : 'neutral';
  const displayName = data.settings.name.trim();
  const today = formatDateLong(new Date());
  const simAssetId = defaultSimAssetId(favorites, data.settings.interestedMarkets);
  const completedChecklist = {
    explore: favorites.length > 0 || data.transactions.length > 0,
    simulate: data.transactions.length > 0,
    lesson: overall.completed > 0,
  };
  const hasFirstSteps = data.transactions.length === 0 && overall.completed === 0;

  if (!hydrated || !ready) {
    return <HomeSkeleton />;
  }

  const handleRefresh = async () => {
    setRefreshingHome(true);
    try {
      await refreshQuotes();
      showToast('Cours actualisés.', 'success');
    } finally {
      setRefreshingHome(false);
    }
  };

  const unavailablePositions = view.unavailablePositions;

  return (
    <div className="page home-page">
      {/* Salutation et date */}
      <header className="home-greeting">
        <div className="home-greeting__text">
          <p className="eyebrow">{today}</p>
          <h1 className="home-greeting__title">Bonjour{displayName ? `, ${displayName}` : ''} 👋</h1>
          <p className="home-greeting__sub">
            {hasFirstSteps
              ? 'Bienvenue dans TradeLab. Explorez les marchés, passez votre première opération fictive ou ouvrez une leçon.'
              : 'Voici l’essentiel de votre portefeuille virtuel et de votre progression.'}
          </p>
        </div>
        <div className="home-greeting__side">
          {providerInfo.isDemo ? <DataBadge kind="simulated" label="DONNÉES SIMULÉES" title={providerInfo.detail} /> : <DataBadge kind="delayed" label={providerInfo.label} title={providerInfo.detail} />}
          <Button variant="tonal" size="sm" icon={RefreshCw} loading={refreshingHome || refreshing} onClick={() => void handleRefresh()}>
            Actualiser
          </Button>
        </div>
      </header>

      {/* Invite d’installation PWA (masquée une fois installée ou reportée) */}
      <InstallBanner />

      {/* Alertes d'état */}
      {!online ? (
        <Callout tone="warning" icon={WifiOff} title="Vous êtes hors ligne">
          Les fonctions locales (simulateur, journal, leçons, TradeCoach) restent disponibles. Les cours en direct et la synchronisation attendront la connexion.
        </Callout>
      ) : null}
      {storageWarning ? <Callout tone="error" title="Sauvegarde locale impossible">{storageWarning}</Callout> : null}
      {syncConfigured && sync.lastSyncError ? (
        <Callout
          tone="error"
          title="Erreur de synchronisation"
          action={
            <Button variant="tonal" size="sm" onClick={() => navigate(settingsRoute('sync'))}>
              Ouvrir
            </Button>
          }
        >
          {sync.lastSyncError} Vos données locales sont conservées.
        </Callout>
      ) : null}
      {fetchError ? (
        <Callout tone="error" title="Données de marché momentanément indisponibles"
          action={<Button variant="tonal" size="sm" icon={RefreshCw} onClick={() => void handleRefresh()}>Réessayer</Button>}
        >
          {fetchError}
        </Callout>
      ) : null}
      {!providerInfo.isDemo && (quoteErrors && Object.keys(quoteErrors).length > 0) ? (
        <Callout tone="warning" title="Certains actifs ne sont pas couverts">
          {Object.values(quoteErrors)[0]}
        </Callout>
      ) : null}

      {/* Carte portefeuille */}
      <Card variant="tonal" className="portfolio-hero">
        <div className="portfolio-hero__glow" aria-hidden />
        <div className="portfolio-hero__top">
          <div>
            <p className="portfolio-hero__label">Capital virtuel total</p>
            <p className="portfolio-hero__value">
              <AnimatedNumber value={totalValue} format={(value) => formatMoney(value, currency)} />
            </p>
            <div className="portfolio-hero__chips">
              {view.totalPnl !== null && view.totalPnlPct !== null ? (
                <>
                  <span className={cx('pnl-pill', `pnl-pill--${pnlTone}`)}>
                    {pnlTone === 'positive' ? <ArrowUpRight size={15} aria-hidden /> : pnlTone === 'negative' ? <ArrowDownRight size={15} aria-hidden /> : null}
                    <span className="num">{formatSignedMoney(view.totalPnl, currency)}</span>
                  </span>
                  <span className={cx('pnl-pct', `tone-${pnlTone}`)}>{formatPercent(view.totalPnlPct, { signed: true })}</span>
                </>
              ) : (
                <span className="pnl-pct muted">Valorisation partielle — résultats latents indisponibles</span>
              )}
            </div>
          </div>
          <span className="portfolio-hero__icon" aria-hidden>
            <TrendingUp size={26} />
          </span>
        </div>

        <dl className="portfolio-hero__stats">
          <div>
            <dt>Solde disponible</dt>
            <dd className="num">
              <AnimatedNumber value={Number(view.cash)} format={(value) => formatMoney(value, currency)} />
            </dd>
          </div>
          <div>
            <dt>Valeur des positions</dt>
            <dd className="num">
              <AnimatedNumber value={Number(view.positionsValue)} format={(value) => formatMoney(value, currency)} />
            </dd>
          </div>
          <div>
            <dt>Capital initial</dt>
            <dd className="num">{formatMoney(view.initialCapital, currency)}</dd>
          </div>
          <div>
            <dt>Gains / pertes réalisés</dt>
            <dd className={cx('num', Number(view.realizedPnl) > 0 ? 'tone-positive' : Number(view.realizedPnl) < 0 ? 'tone-negative' : '')}>
              {formatSignedMoney(view.realizedPnl, currency)}
            </dd>
          </div>
        </dl>

        {view.unavailablePositions > 0 || view.hasStaleData ? (
          <p className="portfolio-hero__warning">
            {view.unavailablePositions > 0
              ? `Valorisation partielle : ${view.unavailablePositions} position${view.unavailablePositions > 1 ? 's' : ''} non valorisée${view.unavailablePositions > 1 ? 's' : ''} faute de cotation ou de taux de change disponible. Aucun chiffre n’est inventé.`
              : 'Certaines cotations ou taux de change sont périmés : la valorisation est indicative.'}
          </p>
        ) : null}

        <div className="portfolio-hero__actions">
          <Button variant="filled" icon={Plus} onClick={() => openTicket({ assetId: simAssetId, side: 'buy' })}>
            Nouvelle simulation
          </Button>
          <Button variant="text" trailingIcon={ArrowRight} onClick={() => navigate('/simulator')}>
            Ouvrir le portefeuille
          </Button>
        </div>
        <p className="portfolio-hero__updated">
          Dernière actualisation : {lastRefreshAt ? `${formatTime(lastRefreshAt)}` : 'en attente'} · {providerInfo.label}
        </p>
      </Card>

      <div className="home-grid">
        {/* Progression */}
        <Card variant="filled" className="home-progress">
          <div className="card-head">
            <div>
              <p className="eyebrow">Academy</p>
              <h2 className="card-title">Progression pédagogique</h2>
            </div>
            <span className="level-badge">
              <GraduationCap size={15} aria-hidden /> {overall.levelLabel}
            </span>
          </div>
          <div className="home-progress__numbers">
            <div>
              <p className="home-progress__pct num">{overall.pct} %</p>
              <p className="muted">
                {overall.completed} leçon{overall.completed > 1 ? 's' : ''} terminée{overall.completed > 1 ? 's' : ''} sur {overall.total}
              </p>
            </div>
            <div className="home-progress__meta">
              {streak.current > 0 ? (
                <span className={cx('meta-pill', 'meta-pill--streak', streak.atRisk && 'is-risk')}>
                  <Flame size={14} aria-hidden fill="currentColor" /> Série : {streak.current} jour{streak.current > 1 ? 's' : ''}
                  {streak.activeToday ? ' · validée' : ' · à entretenir'}
                </span>
              ) : null}
              <span className="meta-pill"><Sparkles size={14} aria-hidden /> {badges} badge{badges > 1 ? 's' : ''}</span>
            </div>
          </div>
          <Progress value={overall.pct} label="Progression globale de la formation" />
          <div className="home-progress__next">
            {nextLesson ? (
              <>
                <div>
                  <p className="eyebrow">Prochaine leçon</p>
                  <p className="home-progress__next-title">{nextLesson.title}</p>
                  <p className="muted small">{nextLesson.durationMinutes} min · {nextLesson.shortDescription}</p>
                </div>
                <Button variant="tonal" icon={BookOpen} onClick={() => navigate(lessonRoute(nextLesson.id))}>
                  Continuer
                </Button>
              </>
            ) : (
              <>
                <div>
                  <p className="home-progress__next-title">Parcours terminé 🎉</p>
                  <p className="muted small">Relisez une leçon ou posez une question à TradeCoach.</p>
                </div>
                <Button variant="tonal" onClick={() => navigate('/academy')}>Revoir</Button>
              </>
            )}
          </div>
        </Card>

        {/* Actions rapides */}
        <Card variant="filled" className="home-quick">
          <div className="card-head">
            <div>
              <p className="eyebrow">Raccourcis</p>
              <h2 className="card-title">Actions rapides</h2>
            </div>
          </div>
          <div className="quick-grid">
            <button type="button" className="quick-action" onClick={() => openTicket({ assetId: simAssetId, side: 'buy' })}>
              <span className="quick-action__icon quick-action__icon--primary" aria-hidden><Plus size={20} /></span>
              <span className="quick-action__text"><strong>Nouvelle simulation</strong><span>Acheter un actif simulable</span></span>
            </button>
            <button type="button" className="quick-action" onClick={() => setFavoriteOpen(true)}>
              <span className="quick-action__icon quick-action__icon--tertiary" aria-hidden><Star size={20} /></span>
              <span className="quick-action__text"><strong>Ajouter un favori</strong><span>Compléter votre watchlist</span></span>
            </button>
            <button
              type="button"
              className="quick-action"
              onClick={() => navigate(nextLesson ? lessonRoute(nextLesson.id) : '/academy')}
            >
              <span className="quick-action__icon quick-action__icon--secondary" aria-hidden><BookOpen size={20} /></span>
              <span className="quick-action__text"><strong>Continuer une leçon</strong><span>{nextLesson ? nextLesson.title : 'Parcours terminé'}</span></span>
            </button>
            <button type="button" className="quick-action" onClick={() => navigate('/journal')}>
              <span className="quick-action__icon quick-action__icon--neutral" aria-hidden><BarChart3 size={20} /></span>
              <span className="quick-action__text"><strong>Consulter les statistiques</strong><span>Journal et résultats</span></span>
            </button>
          </div>
        </Card>
      </div>

      {/* Première utilisation */}
      {hasFirstSteps ? (
        <Card variant="outlined" className="home-checklist">
          <div className="card-head">
            <div>
              <p className="eyebrow">Premiers pas</p>
              <h2 className="card-title">Bien démarrer avec TradeLab</h2>
            </div>
          </div>
          <ul className="checklist">
            <li className={completedChecklist.explore ? 'is-done' : ''}>
              <span className="checklist__mark" aria-hidden>{completedChecklist.explore ? <CheckCircle2 size={20} /> : <Circle size={20} />}</span>
              <span className="checklist__text"><strong>Ajouter un actif à votre watchlist</strong><span>Repérez les marchés qui vous intéressent dans Marchés.</span></span>
              <Button variant="text" size="sm" onClick={() => navigate('/markets')}>Explorer</Button>
            </li>
            <li className={completedChecklist.simulate ? 'is-done' : ''}>
              <span className="checklist__mark" aria-hidden>{completedChecklist.simulate ? <CheckCircle2 size={20} /> : <Circle size={20} />}</span>
              <span className="checklist__text"><strong>Réaliser une première opération fictive</strong><span>0,10 % de frais simulés, aucun ordre réel.</span></span>
              <Button variant="text" size="sm" onClick={() => openTicket({ assetId: simAssetId, side: 'buy' })}>Simuler</Button>
            </li>
            <li className={completedChecklist.lesson ? 'is-done' : ''}>
              <span className="checklist__mark" aria-hidden>{completedChecklist.lesson ? <CheckCircle2 size={20} /> : <Circle size={20} />}</span>
              <span className="checklist__text"><strong>Terminer votre première leçon</strong><span>Quiz et progression enregistrés localement.</span></span>
              <Button variant="text" size="sm" onClick={() => navigate(nextLesson ? lessonRoute(nextLesson.id) : '/academy')}>Commencer</Button>
            </li>
          </ul>
        </Card>
      ) : null}

      {/* Watchlist */}
      <Card variant="filled" className="home-watchlist">
        <div className="card-head">
          <div>
            <p className="eyebrow">Marchés</p>
            <h2 className="card-title">Ma watchlist</h2>
          </div>
          <div className="card-head__actions">
            <Button variant="text" size="sm" icon={Plus} onClick={() => setFavoriteOpen(true)}>
              Ajouter
            </Button>
            <Button variant="text" size="sm" trailingIcon={ArrowRight} onClick={() => navigate('/markets')}>
              Tous les marchés
            </Button>
          </div>
        </div>
        {favorites.length === 0 ? (
          <EmptyState
            icon={Star}
            title="Votre watchlist est vide"
            description="Ajoutez des actifs à vos favoris pour suivre leur prix, leur variation et leur mini-tendance sur l’accueil."
            action={
              <Button variant="tonal" icon={Star} onClick={() => setFavoriteOpen(true)}>
                Ajouter un actif aux favoris
              </Button>
            }
          />
        ) : (
          <ul className="watch-list">
            {favorites.map((assetId) => {
              const asset = ASSET_MAP[assetId];
              if (!asset) return null;
              const quote = quotes[assetId] ?? null;
              const status = getQuoteStatus(quote, now);
              const change = quote?.changePercent;
              const usable = status.usable && quote;
              const positive = (change ?? 0) >= 0;
              return (
                <li key={assetId}>
                  <div className="watch-row">
                    <button type="button" className="watch-row__main" onClick={() => navigate(assetRoute(assetId, 'home'))}>
                      <span className="asset-avatar" aria-hidden>{asset.symbol.slice(0, 3)}</span>
                      <span className="watch-row__name">
                        <strong>{asset.name}</strong>
                        <span className="muted small">
                          {asset.symbol} · {categoryLabel(asset.category)}
                        </span>
                      </span>
                      <span className="watch-row__spark" aria-hidden>
                        {usable && quote.sparkline ? <Sparkline values={quote.sparkline} positive={positive} width={84} height={32} /> : <span className="sparkline sparkline--empty" style={{ width: 84, height: 32 }} />}
                      </span>
                      <span className="watch-row__quote">
                        {usable && quote ? (
                          <>
                            <strong className="num">{formatPrice(quote.price, asset.currency, asset.precision)}</strong>
                            <span className={cx('num small', change === null || change === undefined ? 'muted' : positive ? 'tone-positive' : 'tone-negative')}>
                              {change === null || change === undefined ? status.label : formatPercent(change, { signed: true })}
                            </span>
                          </>
                        ) : (
                          <>
                            <strong className="muted">Indisponible</strong>
                            <span className="small muted">{quoteErrors[assetId] ? 'Erreur de source' : status.kind === 'stale' ? 'Périmé' : 'Pas de cotation'}</span>
                          </>
                        )}
                      </span>
                    </button>
                    <IconButton
                      label={`Retirer ${asset.name} des favoris`}
                      icon={X}
                      size="sm"
                      onClick={() => {
                        actions.removeFavorite(assetId);
                        showToast(`${asset.name} retiré des favoris.`, 'info');
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <p className="watchlist-foot">
          {providerInfo.isDemo
            ? 'Cotations générées par le moteur de démonstration TradeLab — DONNÉES SIMULÉES, sans lien avec les marchés réels.'
            : 'Cotations fournies par la source de marché configurée ; le délai dépend du fournisseur.'}
        </p>
      </Card>

      {/* Activité récente */}
      <Card variant="filled" className="home-activity">
        <div className="card-head">
          <div>
            <p className="eyebrow">Journal</p>
            <h2 className="card-title">Activité récente</h2>
          </div>
          {data.transactions.length > 0 ? (
            <Button variant="text" size="sm" trailingIcon={ArrowRight} onClick={() => navigate('/journal')}>
              Tout le journal
            </Button>
          ) : null}
        </div>
        {recentTransactions.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="Aucune opération simulée pour le moment"
            description="Vos achats et ventes fictifs apparaîtront ici avec leur résultat. Commencez par une petite opération pour découvrir le simulateur."
            action={
              <Button variant="tonal" icon={Plus} onClick={() => openTicket({ assetId: simAssetId, side: 'buy' })}>
                Nouvelle simulation
              </Button>
            }
          />
        ) : (
          <ul className="tx-list">
            {recentTransactions.map((tx) => {
              const asset = ASSET_MAP[tx.assetId];
              const isBuy = tx.type === 'buy';
              const pnl = Number(tx.realizedPnl);
              return (
                <li key={tx.id}>
                  <button type="button" className="tx-row" onClick={() => navigate(txRoute(tx.id))}>
                    <span className={cx('tx-row__icon', isBuy ? 'tx-row__icon--buy' : 'tx-row__icon--sell')} aria-hidden>
                      {isBuy ? <ArrowDownRight size={18} /> : <ArrowUpRight size={18} />}
                    </span>
                    <span className="tx-row__main">
                      <span className="tx-row__title">
                        <strong>{isBuy ? 'Achat' : 'Vente'} · {asset?.name ?? tx.assetId}</strong>
                      </span>
                      <span className="tx-row__sub muted small">
                        {formatQuantity(tx.quantity)} {asset?.symbol ?? ''} à {formatPrice(tx.price, tx.priceCurrency, asset?.precision ?? 2)} · {formatNotificationTime(tx.date)}
                        {tx.quoteIsDemo ? ' · DONNÉES SIMULÉES' : ''}
                      </span>
                    </span>
                    <span className="tx-row__value">
                      {isBuy ? (
                        <span className="num muted">−{formatMoney(tx.netCashFlow.replace('-', ''), tx.portfolioCurrency)}</span>
                      ) : (
                        <span className={cx('num', pnl > 0 ? 'tone-positive' : pnl < 0 ? 'tone-negative' : '')}>{formatSignedMoney(tx.realizedPnl, tx.portfolioCurrency)}</span>
                      )}
                      <span className="small muted">{isBuy ? 'Achat' : tx.reason === 'stop_loss' ? 'Stop-loss' : tx.reason === 'take_profit' ? 'Take-profit' : 'Vente'}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <p className="home-disclaimer">
        TradeLab est un outil pédagogique de simulation. Les opérations sont fictives et ne constituent pas des transactions réelles ni des conseils financiers. Les résultats simulés ne préjugent pas des résultats obtenus sur les marchés.
      </p>

      <QuickAddFavorites open={favoriteOpen} onClose={() => setFavoriteOpen(false)} />
    </div>
  );
}
