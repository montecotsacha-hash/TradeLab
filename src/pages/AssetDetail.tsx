import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Info,
  RefreshCw,
  Star,
} from 'lucide-react';
import { ASSET_MAP, CATEGORY_MAP, categoryLabel } from '../data/assets';
import { useApp } from '../state/AppContext';
import { useUI } from '../state/UIContext';
import { useMarketData } from '../services/market/MarketDataContext';
import { getQuoteStatus } from '../domain/quotes';
import { formatDateTime, formatPercent, formatPrice, formatTime, formatSignedMoney } from '../domain/format';
import { navigate } from '../router';
import { PriceChart } from '../components/charts';
import { AnimatedNumber, Button, Callout, Card, Chip, DataBadge, EmptyState, Skeleton, cx } from '../components/ui';

export function AssetDetailPage({ assetId, from }: { assetId: string; from: string | null }) {
  const asset = ASSET_MAP[assetId];
  const { data, actions } = useApp();
  const { showToast } = useUI();
  const { quotes, quoteErrors, now, ensureQuotes, refreshQuotes, loadingIds, providerKind, ready } = useMarketData();
  const [refreshing, setRefreshing] = useState(false);

  const refreshIds = asset ? [asset.id] : [];

  useEffect(() => {
    if (ready && asset) void ensureQuotes([asset.id]);
  }, [ready, asset, ensureQuotes]);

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

  const backTo = from && ['home', 'markets', 'academy'].includes(from) ? `/${from}` : '/markets';
  const quote = quotes[asset.id] ?? null;
  const status = getQuoteStatus(quote, now);
  const usable = Boolean(quote && status.usable);
  const favorite = data.favorites.includes(asset.id);
  const category = CATEGORY_MAP[asset.category];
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
    { label: 'Fournisseur de données', value: `${asset.provider} (${asset.providerSymbol})` },
  ];

  return (
    <div className="page asset-page">
      <div className="asset-topline">
        <Button variant="text" size="sm" icon={ArrowLeft} onClick={() => navigate(backTo)}>
          {from === 'home' ? 'Retour à l’accueil' : from === 'academy' ? 'Retour à Academy' : 'Retour aux marchés'}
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
                Source : {quote.source} · Mode : {quote.mode === 'realtime' ? 'temps réel' : 'différé'}
              </p>
              {status.kind === 'stale' ? (
                <Callout tone="warning" title="Cotation périmée">
                  {status.detail} La cotation reste affichée à titre indicatif.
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
            <p className="field__hint">Repères fournis par la source de marché lorsque le marché est ouvert.</p>
          </Card>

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
                <p>{category.description}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
