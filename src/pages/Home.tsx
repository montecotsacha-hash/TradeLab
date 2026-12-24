import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Circle,
  Flame,
  GraduationCap,
  MessageCircle,
  RefreshCw,
  Star,
  WifiOff,
  X,
} from 'lucide-react';
import { ASSETS, ASSET_MAP, categoryLabel } from '../data/assets';
import { useApp } from '../state/AppContext';
import { useUI } from '../state/UIContext';
import { useMarketActions, useMarketData, useMarketQuotes, useMarketStatus } from '../services/market/MarketDataContext';
import { getQuoteStatus } from '../domain/quotes';
import { getNextLesson, getOverallProgress, countEarnedBadges } from '../domain/academy';
import { getStreakSummary } from '../domain/streak';
import { formatDateLong, formatPercent, formatPrice, formatTime } from '../domain/format';
import { navigate, assetRoute, lessonRoute, settingsRoute } from '../router';
import { Sparkline } from '../components/charts';
import { InstallBanner } from '../components/InstallBanner';
import { Avatar, Button, Callout, Card, DataBadge, EmptyState, IconButton, Overlay, Progress, Skeleton, cx } from '../components/ui';

function HomeSkeleton() {
  return (
    <div className="page home-page" aria-label="Chargement de l’accueil">
      <div className="home-greeting">
        <div className="stack stack--xs">
          <Skeleton width={190} height={28} />
          <Skeleton width={240} height={16} />
        </div>
      </div>
      <div className="home-grid">
        <Skeleton height={220} radius={26} />
        <Skeleton height={220} radius={26} />
      </div>
      <Skeleton height={230} radius={26} />
    </div>
  );
}

function QuickAddFavorites({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, actions } = useApp();
  const { quotes, loadingIds, now } = useMarketQuotes();
  const { ready } = useMarketStatus();
  const { ensureQuotes } = useMarketActions();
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
                  ) : loadingIds[asset.id] || !ready ? (
                    <Skeleton width={76} height={18} />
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
  const { ready, providerKind, quotes, now, providerInfo, lastRefreshAt, fetchError, refreshQuotes, refreshing, quoteErrors, loadingIds } = useMarketData();
  const { online, showToast } = useUI();
  const [favoriteOpen, setFavoriteOpen] = useState(false);
  const [refreshingHome, setRefreshingHome] = useState(false);

  const favorites = data.favorites;

  const overall = useMemo(() => getOverallProgress(data.lessonProgress), [data.lessonProgress]);
  const nextLesson = useMemo(() => getNextLesson(data.lessonProgress), [data.lessonProgress]);
  const streak = useMemo(() => getStreakSummary(data.streak), [data.streak]);
  const badges = useMemo(() => countEarnedBadges(data.lessonProgress), [data.lessonProgress]);
  const displayName = data.settings.name.trim();
  const today = formatDateLong(new Date());
  const completedChecklist = {
    explore: favorites.length > 0,
    lesson: overall.completed > 0,
    coach: data.coachMessages.some((message) => message.role === 'user'),
  };
  const hasFirstSteps = favorites.length === 0 && overall.completed === 0;

  if (!hydrated) {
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

  return (
    <div className="page home-page">
      {/* Salutation et date */}
      <header className="home-greeting">
        <div className="home-greeting__text">
          <p className="eyebrow">{today}</p>
          <h1 className="home-greeting__title">Bonjour{displayName ? `, ${displayName}` : ''}</h1>
          <p className="home-greeting__sub">
            {hasFirstSteps
              ? 'Bienvenue dans TradeLab. Explorez les marchés, suivez vos favoris ou ouvrez une leçon.'
              : 'Voici l’essentiel de vos marchés suivis et de votre progression.'}
          </p>
        </div>
        <div className="home-greeting__side">
          {providerInfo.kind === 'live' ? (
            <DataBadge kind="delayed" label={providerInfo.label} title={providerInfo.detail} />
          ) : providerKind === 'resolving' ? (
            <span className="meta-pill muted">Initialisation…</span>
          ) : (
            <DataBadge kind="unavailable" label="Cotations indisponibles" title={providerInfo.detail} />
          )}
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
          Les leçons, le glossaire et vos favoris restent disponibles. Les cours en direct et la synchronisation attendront la connexion.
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
      {ready && providerInfo.kind === 'unavailable' ? (
        <Callout tone="warning"
          title="Cotations momentanément indisponibles"
          action={<Button variant="tonal" size="sm" icon={RefreshCw} onClick={() => void handleRefresh()}>Réessayer</Button>}
        >
          {providerInfo.detail} Les cours seront actualisés dès que la source de marché répondra de nouveau.
        </Callout>
      ) : null}
      {providerInfo.kind === 'live' && (quoteErrors && Object.keys(quoteErrors).length > 0) ? (
        <Callout tone="warning" title="Certains actifs ne sont pas couverts">
          {Object.values(quoteErrors)[0]}
        </Callout>
      ) : null}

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
              <span className="meta-pill"><Award size={14} aria-hidden /> {badges} badge{badges > 1 ? 's' : ''}</span>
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
                  <p className="home-progress__next-title">Parcours terminé</p>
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
            <button type="button" className="quick-action" onClick={() => navigate('/markets')}>
              <span className="quick-action__icon quick-action__icon--primary" aria-hidden><BarChart3 size={20} /></span>
              <span className="quick-action__text"><strong>Explorer les marchés</strong><span>Cours, variations et fiches actifs</span></span>
            </button>
            <button type="button" className="quick-action" onClick={() => navigate('/academy/coach')}>
              <span className="quick-action__icon quick-action__icon--neutral" aria-hidden><MessageCircle size={20} /></span>
              <span className="quick-action__text"><strong>Demander à TradeCoach</strong><span>Poser une question pédagogique</span></span>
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
            <li className={completedChecklist.lesson ? 'is-done' : ''}>
              <span className="checklist__mark" aria-hidden>{completedChecklist.lesson ? <CheckCircle2 size={20} /> : <Circle size={20} />}</span>
              <span className="checklist__text"><strong>Terminer votre première leçon</strong><span>Quiz et progression enregistrés localement.</span></span>
              <Button variant="text" size="sm" onClick={() => navigate(nextLesson ? lessonRoute(nextLesson.id) : '/academy')}>Commencer</Button>
            </li>
            <li className={completedChecklist.coach ? 'is-done' : ''}>
              <span className="checklist__mark" aria-hidden>{completedChecklist.coach ? <CheckCircle2 size={20} /> : <Circle size={20} />}</span>
              <span className="checklist__text"><strong>Poser une question à TradeCoach</strong><span>Glossaire, methodes et lecture des données de marché.</span></span>
              <Button variant="text" size="sm" onClick={() => navigate('/academy/coach')}>Essayer</Button>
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
            <Button variant="text" size="sm" icon={Star} onClick={() => setFavoriteOpen(true)}>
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
              const loadingQuote = Boolean(loadingIds[assetId]) || !ready;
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
                        ) : loadingQuote ? (
                          <>
                            <Skeleton width={84} height={18} />
                            <Skeleton width={58} height={12} />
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
          {!ready
            ? 'Chargement des cotations…'
            : providerInfo.kind === 'live'
              ? `Cotations fournies par ${providerInfo.source} ; le délai dépend du fournisseur.${lastRefreshAt ? ` Dernière actualisation : ${formatTime(lastRefreshAt)}.` : ''}`
              : 'Aucune cotation disponible pour le moment. Vérifiez votre connexion puis actualisez les cours.'}
        </p>
      </Card>

      <p className="home-disclaimer">
        TradeLab est un outil pédagogique d’information sur les marchés. Ses contenus ne constituent pas des conseils financiers ni une incitation à investir. Les performances passées ne préjugent pas des résultats futurs.
      </p>

      <QuickAddFavorites open={favoriteOpen} onClose={() => setFavoriteOpen(false)} />
    </div>
  );
}
