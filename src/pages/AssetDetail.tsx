import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Info,
  Lock,
  RefreshCw,
  ShoppingCart,
  Star,
  TrendingUp,
} from 'lucide-react';
import { ASSET_MAP, CATEGORY_MAP, categoryLabel } from '../data/assets';
import { useApp } from '../state/AppContext';
import { useUI } from '../state/UIContext';
import { useMarketData } from '../services/market/MarketDataContext';
import { getQuoteStatus } from '../domain/quotes';
import { findConversion, getRequiredFxPairIds } from '../domain/currency';
import { valuePortfolio } from '../domain/valuation';
import {
  formatDateTime,
  formatFxRate,
  formatMoney,
  formatPercent,
  formatPrice,
  formatQuantity,
  formatSignedMoney,
  formatTime,
} from '../domain/format';
import { navigate } from '../router';
import { PriceChart } from '../components/charts';
import { AnimatedNumber, Button, Callout, Card, Chip, DataBadge, EmptyState, Skeleton, cx } from '../components/ui';

export function AssetDetailPage({ assetId, from }: { assetId: string; from: string | null }) {
  const asset = ASSET_MAP[assetId];
  const { data, actions } = useApp();
  const { openTicket, showToast } = useUI();
  const { quotes, quoteErrors, now, ensureQuotes, refreshQuotes, loadingIds, providerKind, ready } = useMarketData();
  const [refreshing, setRefreshing] = useState(false);

  const fxPairs = useMemo(() => (asset ? getRequiredFxPairIds(asset.currency, data.portfolio.currency) : []), [asset, data.portfolio.currency]);
  const refreshIds = useMemo(() => (asset ? [asset.id, ...fxPairs] : []), [asset, fxPairs]);

  useEffect(() => {
    if (ready && refreshIds.length > 0) void ensureQuotes(refreshIds);
  }, [ready, refreshIds, ensureQuotes]);

  const position = useMemo(() => data.positions.find((item) => item.assetId === assetId) ?? null, [data.positions, assetId]);
  const view = useMemo(() => valuePortfolio(data, quotes, now), [data, quotes, now]);
  const positionView = view.positions.find((item) => item.position.assetId === assetId) ?? null;

  if (!asset) {
    return (
      <div className="page asset-page">
        <EmptyState
          icon={AlertTriangle}
          title="Actif introuvable"
          description="Cet actif ne fait pas partie du catalogue TradeLab."
          action={<Button variant="tonal" icon={ArrowLeft} onClick={() => navigate('/markets')}>Retour aux marchés</Button>}
        />
      </div>
    );
  }

  const backTo = from && ['home', 'markets', 'simulator', 'journal', 'academy'].includes(from) ? `/${from}` : '/markets';
  const quote = quotes[asset.id] ?? null;
  const status = getQuoteStatus(quote, now);
  const usable = Boolean(quote && status.usable);
  const favorite = data.favorites.includes(asset.id);
  const category = CATEGORY_MAP[asset.category];
  const conversion = usable ? findConversion(asset.currency, data.portfolio.currency, quotes, now) : null;
  const change = quote?.changePercent;
  const changeAbs = quote?.change;
  const positive = (change ?? 0) >= 0;
  const isLoadingQuote = Boolean(loadingIds[asset.id]) || !ready;

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshQuotes(refreshIds);
      if (providerKind !== 'resolving') await ensureQuotes(refreshIds);
      showToast('Cotation actualisée.', 'success');
    } finally {
      setRefreshing(false);
    }
  };

  const detailRows: { label: string; value: string }[] = [
    { label: 'Classe d’actif', value: categoryLabel(asset.category) },
    { label: 'Devise de cotation', value: asset.currency },
    { label: 'Précision d’affichage', value: `${asset.precision} décimale${asset.precision > 1 ? 's' : ''}` },
    { label: 'Pas de quantité', value: asset.quantityDecimals === 0 ? 'Quantité entière' : `Jusqu’à ${asset.quantityDecimals} décimale${asset.quantityDecimals > 1 ? 's' : ''}` },
    { label: 'Fournisseur de données', value: `${asset.provider} (${asset.providerSymbol})` },
    { label: 'Simulation', value: asset.simulatable ? 'Disponible au comptant (position longue)' : 'Suivi uniquement dans cette version' },
  ];

  return (
    <div className="page asset-page">
      <div className="asset-topline">
        <Button variant="text" size="sm" icon={ArrowLeft} onClick={() => navigate(backTo)}>
          {from === 'simulator' ? 'Retour au simulateur' : from === 'home' ? 'Retour à l’accueil' : 'Retour aux marchés'}
        </Button>
      </div>

      {/* En-tête actif */}
      <Card variant="filled" className="asset-hero">
        <div className="asset-hero__head">
          <div className="asset-hero__identity">
            <span className="asset-avatar asset-avatar--lg" aria-hidden>{asset.symbol.slice(0, 3)}</span>
            <div>
              <div className="asset-hero__chips">
                <Chip className="chip--static">{categoryLabel(asset.category)}</Chip>
                {asset.simulatable ? <Chip className="chip--static chip--simulable">Simulable</Chip> : <Chip className="chip--static" icon={Lock}>Suivi uniquement</Chip>}
              </div>
              <h1 className="asset-hero__name">{asset.name}</h1>
              <p className="asset-hero__symbol">{asset.symbol} · {asset.currency}</p>
            </div>
          </div>
          <div className="asset-hero__actions">
            <Button
              variant={favorite ? 'tonal' : 'outlined'}
              icon={Star}
              onClick={() => {
                const added = actions.toggleFavorite(asset.id);
                showToast(added ? `${asset.name} ajouté aux favoris.` : `${asset.name} retiré des favoris.`, 'success');
              }}
            >
              {favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            </Button>
            {asset.simulatable ? (
              <Button variant="filled" icon={ShoppingCart} onClick={() => openTicket({ assetId: asset.id, side: 'buy', lockAsset: true })}>
                Simuler une opération
              </Button>
            ) : null}
          </div>
        </div>

        <div className="asset-hero__price-block">
          {isLoadingQuote && !quote ? (
            <div className="stack stack--xs">
              <Skeleton width={220} height={46} />
              <Skeleton width={160} height={18} />
            </div>
          ) : usable && quote ? (
            <>
              <div className="asset-hero__price-line">
                <span className="asset-hero__price">
                  <AnimatedNumber value={quote.price} format={(value) => formatPrice(value, asset.currency, asset.precision)} />
                </span>
                {change !== null && change !== undefined ? (
                  <span className={cx('asset-hero__change', positive ? 'tone-positive' : 'tone-negative')}>
                    {positive ? <ArrowUpRight size={18} aria-hidden /> : <ArrowDownRight size={18} aria-hidden />}
                    <span className="num">{formatPercent(change, { signed: true })}</span>
                    {changeAbs !== null && changeAbs !== undefined ? (
                      <span className="num asset-hero__change-abs">{formatSignedMoney(changeAbs, asset.currency, { decimals: asset.precision })}</span>
                    ) : null}
                  </span>
                ) : (
                  <span className="muted">Variation journalière indisponible</span>
                )}
              </div>
              <div className="asset-hero__meta">
                <DataBadge kind={status.kind} label={status.label} title={status.detail} />
                <span className="muted small">Dernière actualisation : {formatDateTime(quote.quoteTime)} ({formatTime(quote.collectedAt)})</span>
              </div>
              <p className="asset-hero__source">
                Source : {quote.source} · Mode : {quote.isDemo ? 'simulé (démonstration)' : quote.mode === 'realtime' ? 'temps réel' : 'différé'}
              </p>
              {!status.executable ? (
                <Callout tone="warning" title="Cotation périmée">
                  {status.detail} La cotation reste affichée à titre indicatif, mais les opérations et la surveillance des niveaux sont suspendues.
                </Callout>
              ) : null}
            </>
          ) : (
            <Callout
              tone="warning"
              icon={AlertTriangle}
              title="Cotation indisponible pour cet actif"
              action={
                <Button variant="tonal" size="sm" icon={RefreshCw} loading={refreshing} onClick={() => void handleRefresh()}>
                  Actualiser
                </Button>
              }
            >
              {quoteErrors[asset.id] ?? status.detail} Aucun cours n’est inventé : réessayez plus tard ou consultez la source configurée.
            </Callout>
          )}
          <div className="asset-hero__refresh">
            <Button variant="text" size="sm" icon={RefreshCw} loading={refreshing} onClick={() => void handleRefresh()}>
              Actualiser la cotation
            </Button>
          </div>
        </div>

        {usable && quote && asset.currency !== data.portfolio.currency ? (
          <div className="asset-hero__fx">
            {conversion ? (
              <p>
                <Info size={15} aria-hidden /> Conversion {asset.currency} → {data.portfolio.currency} : 1 {asset.currency} = {formatFxRate(conversion.rate)} {data.portfolio.currency}
                {conversion.stale ? ' (taux périmé)' : ''} · 1 {asset.symbol} ≈ {formatMoney(quote.price * Number(conversion.rate), data.portfolio.currency)}
              </p>
            ) : (
              <p className="tone-negative"><Info size={15} aria-hidden /> Taux de change {asset.currency} → {data.portfolio.currency} indisponible : la simulation de cet actif sera bloquée tant qu’aucun taux fiable ne sera disponible.</p>
            )}
          </div>
        ) : null}

        {!asset.simulatable ? (
          <div className="asset-hero__track-note">
            <Lock size={16} aria-hidden />
            <p>{category.simulationNote} TradeLab suit cet instrument à des fins pédagogiques, sans contrat à effet de levier ni multiplicateur supposé.</p>
          </div>
        ) : null}
      </Card>

      <div className="asset-layout">
        <Card variant="filled" className="asset-chart-card">
          <div className="card-head">
            <div>
              <p className="eyebrow">Historique</p>
              <h2 className="card-title">Graphique des cours</h2>
            </div>
          </div>
          <PriceChart asset={asset} />
        </Card>

        <div className="asset-side">
          {/* Statistiques de séance */}
          <Card variant="filled">
            <div className="card-head">
              <h2 className="card-title">Repères de séance</h2>
            </div>
            {usable && quote ? (
              <dl className="stats-grid">
                <div>
                  <dt>Ouverture</dt>
                  <dd className="num">{quote.open !== null && quote.open !== undefined ? formatPrice(quote.open, asset.currency, asset.precision) : '—'}</dd>
                </div>
                <div>
                  <dt>Plus haut</dt>
                  <dd className="num">{quote.dayHigh !== null && quote.dayHigh !== undefined ? formatPrice(quote.dayHigh, asset.currency, asset.precision) : '—'}</dd>
                </div>
                <div>
                  <dt>Plus bas</dt>
                  <dd className="num">{quote.dayLow !== null && quote.dayLow !== undefined ? formatPrice(quote.dayLow, asset.currency, asset.precision) : '—'}</dd>
                </div>
                <div>
                  <dt>Clôture précédente</dt>
                  <dd className="num">{quote.previousClose !== null && quote.previousClose !== undefined ? formatPrice(quote.previousClose, asset.currency, asset.precision) : '—'}</dd>
                </div>
              </dl>
            ) : (
              <p className="muted small">Ces repères seront affichés dès qu’une cotation valide sera disponible pour {asset.name}.</p>
            )}
            <p className="field__hint">
              {quote?.isDemo
                ? 'Repères générés par le moteur de démonstration — DONNÉES SIMULÉES.'
                : 'Repères fournis par la source de marché lorsque le marché est ouvert.'}
            </p>
          </Card>

          {/* Position ouverte */}
          {position ? (
            <Card variant="filled" className="asset-position">
              <div className="card-head">
                <h2 className="card-title">Votre position simulée</h2>
                <span className="tag tag--simulable">Ouverte</span>
              </div>
              <dl className="summary-list summary-list--compact">
                <div>
                  <dt>Quantité détenue</dt>
                  <dd className="num">{formatQuantity(position.quantity)} {asset.symbol}</dd>
                </div>
                <div>
                  <dt>Prix moyen d’entrée</dt>
                  <dd className="num">{formatPrice(position.avgEntryPrice, asset.currency, asset.precision)}</dd>
                </div>
                <div>
                  <dt>Coût de revient (frais inclus)</dt>
                  <dd className="num">{formatMoney(position.costBasis, data.portfolio.currency)}</dd>
                </div>
                <div>
                  <dt>Valeur actuelle</dt>
                  <dd className="num">{positionView?.marketValue ? formatMoney(positionView.marketValue, data.portfolio.currency) : 'Indisponible'}</dd>
                </div>
                <div>
                  <dt>Résultat latent</dt>
                  <dd className={cx('num', positionView?.unrealizedPnl ? (Number(positionView.unrealizedPnl) >= 0 ? 'tone-positive' : 'tone-negative') : 'muted')}>
                    {positionView?.unrealizedPnl ? formatSignedMoney(positionView.unrealizedPnl, data.portfolio.currency) : '—'}
                    {positionView?.unrealizedPct !== null && positionView?.unrealizedPct !== undefined ? ` (${formatPercent(positionView.unrealizedPct, { signed: true })})` : ''}
                  </dd>
                </div>
                <div>
                  <dt>Stop-loss / Take-profit</dt>
                  <dd className="num">
                    {position.stopLoss ? formatPrice(position.stopLoss, asset.currency, asset.precision) : 'aucun'} / {position.takeProfit ? formatPrice(position.takeProfit, asset.currency, asset.precision) : 'aucun'}
                  </dd>
                </div>
              </dl>
              {positionView?.monitoringPaused ? (
                <Callout tone="warning" title="Surveillance en pause">{positionView.monitoringReason}</Callout>
              ) : null}
              <div className="asset-position__actions">
                <Button variant="tonal" onClick={() => openTicket({ assetId: asset.id, side: 'sell', lockAsset: true })}>
                  Vendre une partie ou tout
                </Button>
                <Button variant="text" icon={TrendingUp} onClick={() => navigate('/simulator')}>
                  Gérer dans le simulateur
                </Button>
              </div>
            </Card>
          ) : null}

          {/* Informations instrument */}
          <Card variant="filled">
            <div className="card-head">
              <h2 className="card-title">Informations sur l’instrument</h2>
            </div>
            <p className="asset-description">{asset.description}</p>
            <dl className="info-list">
              {detailRows.map((row) => (
                <div key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
            <div className="category-note category-note--compact">
              <span className="category-note__icon" aria-hidden><Info size={16} /></span>
              <div>
                <strong>{category.label}</strong>
                <p>{category.description} {category.simulationNote}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
