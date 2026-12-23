import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  History,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Wallet,
  WifiOff,
} from 'lucide-react';
import type { Position } from '../types';
import { ASSET_MAP, categoryLabel } from '../data/assets';
import { useApp } from '../state/AppContext';
import { useUI } from '../state/UIContext';
import { useMarketData } from '../services/market/MarketDataContext';
import { valuePortfolio, type PositionView } from '../domain/valuation';
import { getQuoteStatus } from '../domain/quotes';
import { findConversion, getRequiredFxPairIds } from '../domain/currency';
import { FEE_RATE_PERCENT } from '../domain/decimal';
import {
  formatMoney,
  formatPercent,
  formatPrice,
  formatQuantity,
  formatSignedMoney,
  formatTime,
} from '../domain/format';
import { navigate } from '../router';
import { PortfolioChart, type PortfolioRange } from '../components/charts';
import {
  AnimatedNumber,
  Button,
  Callout,
  Card,
  DataBadge,
  EmptyState,
  Overlay,
  Progress,
  Skeleton,
  TextField,
  cx,
} from '../components/ui';

function PositionCard({
  view,
  currency,
  sharePct,
  onSell,
  onBuy,
  onLevels,
}: {
  view: PositionView;
  currency: string;
  sharePct: number;
  onSell: () => void;
  onBuy: () => void;
  onLevels: () => void;
}) {
  const { position, asset, quote, status, canValue, marketValue, unrealizedPnl, unrealizedPct } = view;
  if (!asset) return null;
  const pnlTone = unrealizedPnl === null ? 'neutral' : Number(unrealizedPnl) > 0 ? 'positive' : Number(unrealizedPnl) < 0 ? 'negative' : 'neutral';

  return (
    <article className="position-card">
      <div className="position-card__head">
        <button type="button" className="position-card__identity" onClick={() => navigate(`/asset/${asset.id}?from=simulator`)}>
          <span className="asset-avatar" aria-hidden>{asset.symbol.slice(0, 3)}</span>
          <span>
            <strong>{asset.name}</strong>
            <span className="muted small">{asset.symbol} · {categoryLabel(asset.category)}</span>
          </span>
        </button>
        <div className="position-card__badges">
          {quote && status.executable ? (
            <DataBadge kind={status.kind} label={status.label} compact title={status.detail} />
          ) : (
            <DataBadge kind={status.kind} label={status.kind === 'stale' ? 'Cotation périmée' : 'Cotation indisponible'} compact title={status.detail} />
          )}
        </div>
      </div>

      <dl className="position-card__grid">
        <div>
          <dt>Quantité</dt>
          <dd className="num">{formatQuantity(position.quantity)} {asset.symbol}</dd>
        </div>
        <div>
          <dt>Prix moyen d’entrée</dt>
          <dd className="num">{formatPrice(position.avgEntryPrice, asset.currency, asset.precision)}</dd>
        </div>
        <div>
          <dt>Dernier cours</dt>
          <dd className="num">
            {quote && status.usable ? formatPrice(quote.price, asset.currency, asset.precision) : '—'}
            {quote && status.usable && quote.isDemo ? <span className="position-card__sim"> · simulé</span> : null}
          </dd>
        </div>
        <div>
          <dt>Valeur actuelle</dt>
          <dd className="num">{canValue && marketValue ? formatMoney(marketValue, currency) : 'Indisponible'}</dd>
        </div>
        <div>
          <dt>Coût de revient</dt>
          <dd className="num">{formatMoney(position.costBasis, currency)}</dd>
        </div>
        <div>
          <dt>Résultat latent</dt>
          <dd className={cx('num', `tone-${pnlTone}`)}>
            {unrealizedPnl !== null ? formatSignedMoney(unrealizedPnl, currency) : '—'}
            {unrealizedPct !== null ? ` (${formatPercent(unrealizedPct, { signed: true })})` : ''}
          </dd>
        </div>
      </dl>

      <div className="position-card__allocation">
        <div className="position-card__alloc-labels">
          <span className="small muted">Part de la valeur des positions</span>
          <span className="small num">{formatPercent(sharePct, { decimals: 1 })}</span>
        </div>
        <Progress value={sharePct} label="Part de la position dans les positions valorisées" />
      </div>

      <div className="position-card__levels">
        <span className={cx('level-chip', position.stopLoss ? 'level-chip--sl' : 'level-chip--none')}>
          <ShieldAlert size={14} aria-hidden />
          Stop-loss : {position.stopLoss ? formatPrice(position.stopLoss, asset.currency, asset.precision) : 'aucun'}
        </span>
        <span className={cx('level-chip', position.takeProfit ? 'level-chip--tp' : 'level-chip--none')}>
          <ShieldCheck size={14} aria-hidden />
          Take-profit : {position.takeProfit ? formatPrice(position.takeProfit, asset.currency, asset.precision) : 'aucun'}
        </span>
      </div>

      {view.warning ? <p className="position-card__warning">{view.warning}</p> : null}
      {view.monitoringPaused && view.monitoringReason ? (
        <p className="position-card__warning"><ShieldAlert size={14} aria-hidden /> {view.monitoringReason}</p>
      ) : null}

      <div className="position-card__actions">
        <Button variant="filled" size="sm" icon={ArrowDownRight} onClick={onSell}>
          Vendre
        </Button>
        <Button variant="tonal" size="sm" icon={ArrowUpRight} onClick={onBuy}>
          Renforcer
        </Button>
        <Button variant="outlined" size="sm" icon={Pencil} onClick={onLevels}>
          Niveaux SL / TP
        </Button>
      </div>
    </article>
  );
}

function LevelsDialog({
  position,
  currency,
  onClose,
}: {
  position: Position | null;
  currency: string;
  onClose: () => void;
}) {
  const { actions } = useApp();
  const { quotes, now, refreshQuotes, ensureQuotes } = useMarketData();
  const { showToast } = useUI();
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');
  const [error, setError] = useState<string | null>(null);

  const asset = position ? ASSET_MAP[position.assetId] : null;
  const quote = position ? quotes[position.assetId] ?? null : null;
  const status = getQuoteStatus(quote, now);

  useEffect(() => {
    if (!position) return;
    setStopLoss(position.stopLoss ?? '');
    setTakeProfit(position.takeProfit ?? '');
    setError(null);
    const pairs = asset ? getRequiredFxPairIds(asset.currency, currency) : [];
    void ensureQuotes([position.assetId, ...pairs]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position?.id]);

  if (!position || !asset) return null;

  const referencePrice = quote && status.usable ? String(quote.price) : null;
  const conversion = referencePrice ? findConversion(asset.currency, currency, quotes, now) : null;

  const handleSave = () => {
    setError(null);
    const result = actions.updatePositionLevels(
      position.id,
      {
        stopLoss: stopLoss.trim() === '' ? null : stopLoss.trim(),
        takeProfit: takeProfit.trim() === '' ? null : takeProfit.trim(),
      },
      referencePrice,
    );
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    showToast('Niveaux stop-loss / take-profit mis à jour.', 'success');
    onClose();
  };

  return (
    <Overlay
      open
      onClose={onClose}
      variant="dialog"
      size="md"
      title="Niveaux stop-loss et take-profit"
      description={`${asset.name} (${asset.symbol}) · position longue de ${formatQuantity(position.quantity)} ${asset.symbol}`}
      footer={
        <>
          <Button variant="text" onClick={onClose}>Annuler</Button>
          <Button variant="filled" onClick={handleSave}>Enregistrer les niveaux</Button>
        </>
      }
    >
      <div className="levels-dialog">
        <div className="levels-dialog__quote">
          <span>
            <span className="muted small">Dernier cours</span>
            <strong className="num">{quote && status.usable ? formatPrice(quote.price, asset.currency, asset.precision) : 'Indisponible'}</strong>
          </span>
          <span className="levels-dialog__right">
            <DataBadge kind={status.kind} label={status.label} compact title={status.detail} />
            {!status.executable && quote ? (
              <Button variant="text" size="sm" icon={RefreshCw} onClick={() => void refreshQuotes([position.assetId])}>Actualiser</Button>
            ) : null}
          </span>
        </div>
        {!quote || !status.executable ? (
          <Callout tone="warning" title="Surveillance en pause">
            {status.kind === 'stale' ? 'La cotation est trop ancienne.' : 'Aucune cotation fraîche n’est disponible.'} Vous pouvez retirer les niveaux existants, mais pas en définir de nouveaux tant que le cours actuel n’est pas vérifiable.
          </Callout>
        ) : null}
        <TextField
          label="Stop-loss"
          value={stopLoss}
          onValueChange={setStopLoss}
          placeholder="Prix de déclenchement en cas de baisse"
          inputMode="decimal"
          autoComplete="off"
          suffix={<span className="field__unit">{asset.currency}</span>}
          hint={`Doit être strictement inférieur au prix actuel${quote && status.usable ? ` (${formatPrice(quote.price, asset.currency, asset.precision)})` : ''}. Laisser vide pour retirer le niveau.`}
        />
        <TextField
          label="Take-profit"
          value={takeProfit}
          onValueChange={setTakeProfit}
          placeholder="Objectif de gain"
          inputMode="decimal"
          autoComplete="off"
          suffix={<span className="field__unit">{asset.currency}</span>}
          hint="Doit être strictement supérieur au prix actuel. Laisser vide pour retirer le niveau."
        />
        {error ? <Callout tone="error">{error}</Callout> : null}
        <p className="field__hint">
          Les niveaux sont vérifiés à chaque cotation fraîche. En cas de gap, la vente simulée se fait au prix courant disponible, pas au niveau théorique : le déclenchement dans une simulation ne garantit pas le prix d’exécution d’un marché réel.
        </p>
      </div>
    </Overlay>
  );
}

function SimulatorSkeleton() {
  return (
    <div className="page simulator-page" aria-label="Chargement du simulateur">
      <div className="stack stack--xs">
        <Skeleton width={180} height={30} />
        <Skeleton width={320} height={16} />
      </div>
      <Skeleton height={168} radius={30} />
      <div className="kpi-grid">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} height={104} radius={24} />
        ))}
      </div>
      <Skeleton height={320} radius={28} />
    </div>
  );
}

export function SimulatorPage() {
  const { data, hydrated } = useApp();
  const { ready, quotes, now, refreshQuotes, ensureQuotes, refreshing, providerInfo, lastRefreshAt, fetchError } = useMarketData();
  const { openTicket, showToast, online } = useUI();
  const [range, setRange] = useState<PortfolioRange>('ALL');
  const [levelsPositionId, setLevelsPositionId] = useState<string | null>(null);
  const [refreshingSim, setRefreshingSim] = useState(false);

  const view = useMemo(() => valuePortfolio(data, quotes, now), [data, quotes, now]);
  const currency = view.currency;

  // Charge les cotations des positions, des favoris et les paires de change nécessaires.
  useEffect(() => {
    if (!ready) return;
    const ids = new Set<string>(data.positions.map((position) => position.assetId));
    for (const position of data.positions) {
      const asset = ASSET_MAP[position.assetId];
      if (asset && asset.currency !== currency) {
        for (const pairId of getRequiredFxPairIds(asset.currency, currency)) ids.add(pairId);
      }
    }
    for (const favorite of data.favorites) ids.add(favorite);
    if (ids.size > 0) void ensureQuotes([...ids]);
  }, [ready, data.positions, data.favorites, currency, ensureQuotes]);

  const levelsPosition = levelsPositionId ? data.positions.find((position) => position.id === levelsPositionId) ?? null : null;
  const pausedPositions = view.positions.filter((item) => item.monitoringPaused);

  if (!hydrated || !ready) return <SimulatorSkeleton />;

  const handleRefresh = async () => {
    setRefreshingSim(true);
    try {
      await refreshQuotes();
      showToast('Cours et valorisation actualisés.', 'success');
    } finally {
      setRefreshingSim(false);
    }
  };

  const totalValue = Number(view.totalValue);
  const totalTone = view.totalPnl === null ? 'neutral' : Number(view.totalPnl) > 0 ? 'positive' : Number(view.totalPnl) < 0 ? 'negative' : 'neutral';
  const realizedTone = Number(view.realizedPnl) > 0 ? 'positive' : Number(view.realizedPnl) < 0 ? 'negative' : 'neutral';
  const unrealizedTone = view.unrealizedPnl === null ? 'neutral' : Number(view.unrealizedPnl) > 0 ? 'positive' : Number(view.unrealizedPnl) < 0 ? 'negative' : 'neutral';

  const startNewTrade = () => {
    const held = data.positions[0]?.assetId;
    const fallback = data.favorites.find((id) => ASSET_MAP[id]?.simulatable);
    openTicket({ assetId: held ?? fallback ?? 'btc', side: 'buy' });
  };

  return (
    <div className="page simulator-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Portefeuille virtuel</p>
          <h1 className="page-heading__title">Simulateur</h1>
          <p className="page-heading__sub">Expérimentez achats et ventes fictifs au comptant, avec frais simulés de {FEE_RATE_PERCENT} et conversion de devise automatique.</p>
        </div>
        <div className="page-heading__actions">
          {providerInfo.isDemo ? <DataBadge kind="simulated" label="DONNÉES SIMULÉES" title={providerInfo.detail} /> : <DataBadge kind="delayed" label={providerInfo.label} title={providerInfo.detail} />}
          <Button variant="tonal" icon={RefreshCw} loading={refreshingSim || refreshing} onClick={() => void handleRefresh()}>
            Actualiser
          </Button>
          <Button variant="filled" icon={Plus} onClick={startNewTrade}>
            Nouvelle opération
          </Button>
        </div>
      </header>

      {!online ? (
        <Callout tone="warning" icon={WifiOff} title="Vous êtes hors ligne">
          La simulation reste disponible avec les dernières cotations utilisables ou les données simulées. La surveillance des niveaux est suspendue si les cotations sont périmées.
        </Callout>
      ) : null}
      {fetchError ? (
        <Callout tone="error" title="Données de marché indisponibles" action={<Button variant="tonal" size="sm" onClick={() => void handleRefresh()}>Réessayer</Button>}>
          {fetchError}
        </Callout>
      ) : null}
      {!view.complete || view.hasStaleData ? (
        <Callout tone="warning" title={view.complete ? 'Valorisation indicative' : 'Valorisation partielle'}>
          {view.unavailablePositions > 0
            ? `${view.unavailablePositions} position${view.unavailablePositions > 1 ? 's ne sont' : ' n’est'} pas valorisée${view.unavailablePositions > 1 ? '' : 'e'} faute de cotation ou de taux de change disponible. Les gains latents et le résultat total ne sont pas affichés pour ne pas inventer de chiffres.`
            : 'Certaines cotations ou certains taux de change sont périmés : la valeur totale est indicative.'}
        </Callout>
      ) : null}
      {pausedPositions.length > 0 ? (
        <Callout tone="warning" title="Surveillance des niveaux en pause">
          {pausedPositions.map((item) => `${item.asset?.name ?? item.position.assetId} : ${item.monitoringReason ?? 'données insuffisantes'}`).join(' · ')}
        </Callout>
      ) : null}

      {/* Carte capital */}
      <Card variant="tonal" className="sim-hero">
        <div className="sim-hero__main">
          <p className="portfolio-hero__label">Valeur totale du portefeuille</p>
          <p className="portfolio-hero__value">
            <AnimatedNumber value={totalValue} format={(value) => formatMoney(value, currency)} />
          </p>
          {view.totalPnl !== null && view.totalPnlPct !== null ? (
            <div className="portfolio-hero__chips">
              <span className={cx('pnl-pill', `pnl-pill--${totalTone}`)}>
                {totalTone === 'positive' ? <ArrowUpRight size={15} aria-hidden /> : totalTone === 'negative' ? <ArrowDownRight size={15} aria-hidden /> : null}
                <span className="num">{formatSignedMoney(view.totalPnl, currency)}</span>
              </span>
              <span className={cx('pnl-pct', `tone-${totalTone}`)}>{formatPercent(view.totalPnlPct, { signed: true })}</span>
              <span className="muted small">depuis le capital initial de {formatMoney(view.initialCapital, currency)}</span>
            </div>
          ) : (
            <p className="muted small">Résultat total indisponible tant que la valorisation est partielle.</p>
          )}
        </div>
        <div className="sim-hero__actions">
          <Button variant="filled" icon={Plus} onClick={startNewTrade}>Prendre une position</Button>
          <Button variant="text" icon={History} onClick={() => navigate('/journal')}>Voir le journal</Button>
        </div>
        <p className="portfolio-hero__updated">
          Portefeuille fictif en {currency} · dernier relevé de valeur : {lastRefreshAt ? formatTime(lastRefreshAt) : 'en attente'}
        </p>
      </Card>

      <div className="kpi-grid">
        <Card variant="filled" className="kpi">
          <span className="kpi__label">Capital disponible</span>
          <span className="kpi__value num"><AnimatedNumber value={Number(view.cash)} format={(value) => formatMoney(value, currency)} /></span>
          <span className="kpi__hint">Liquidités prêtes à investir</span>
        </Card>
        <Card variant="filled" className="kpi">
          <span className="kpi__label">Valeur des positions</span>
          <span className="kpi__value num"><AnimatedNumber value={Number(view.positionsValue)} format={(value) => formatMoney(value, currency)} /></span>
          <span className="kpi__hint">{data.positions.length} position{data.positions.length > 1 ? 's' : ''} ouverte{data.positions.length > 1 ? 's' : ''}{view.unavailablePositions > 0 ? ` · ${view.unavailablePositions} non valorisée` : ''}</span>
        </Card>
        <Card variant="filled" className="kpi">
          <span className="kpi__label">Gains / pertes réalisés</span>
          <span className={cx('kpi__value num', `tone-${realizedTone}`)}>{formatSignedMoney(view.realizedPnl, currency)}</span>
          <span className="kpi__hint">Ventes cumulées, frais inclus · frais payés : {formatMoney(view.totalFeesPaid, currency)}</span>
        </Card>
        <Card variant="filled" className="kpi">
          <span className="kpi__label">Gains / pertes non réalisés</span>
          <span className={cx('kpi__value num', `tone-${unrealizedTone}`)}>
            {view.unrealizedPnl !== null ? formatSignedMoney(view.unrealizedPnl, currency) : 'Indisponible'}
          </span>
          <span className="kpi__hint">Variation latente des positions ouvertes, frais inclus</span>
        </Card>
      </div>

      {/* Positions */}
      <section className="sim-section" aria-labelledby="positions-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">Positions</p>
            <h2 className="section-title" id="positions-title">Positions ouvertes</h2>
          </div>
          {data.positions.length > 0 ? (
            <Button variant="tonal" size="sm" icon={Plus} onClick={startNewTrade}>Acheter</Button>
          ) : null}
        </div>
        {data.positions.length === 0 ? (
          <Card variant="filled">
            <EmptyState
              icon={Wallet}
              title="Aucune position ouverte"
              description="Vous détenez uniquement des liquidités virtuelles. Choisissez un actif simulable (action, ETF ou cryptomonnaie) pour ouvrir votre première position longue au comptant."
              action={<Button variant="filled" icon={Plus} onClick={startNewTrade}>Prendre une position</Button>}
            />
            <p className="sim-rule-note">
              Règles de la version 1 : achat et vente au comptant, positions longues uniquement, frais simulés de {FEE_RATE_PERCENT}. Le Forex, les indices, les matières premières, les ventes à découvert et le levier ne sont pas simulés.
            </p>
          </Card>
        ) : (
          <>
            <div className="position-grid">
              {view.positions.map((item) => (
                <PositionCard
                  key={item.position.id}
                  view={item}
                  currency={currency}
                  sharePct={view.allocations.find((allocation) => allocation.assetId === item.position.assetId)?.pct ?? 0}
                  onSell={() => openTicket({ assetId: item.position.assetId, side: 'sell', lockAsset: true })}
                  onBuy={() => openTicket({ assetId: item.position.assetId, side: 'buy', lockAsset: true })}
                  onLevels={() => setLevelsPositionId(item.position.id)}
                />
              ))}
            </div>
            <p className="sim-rule-note">
              Le déclenchement d’un stop-loss ou d’un take-profit dans la simulation utilise le dernier cours disponible et ne garantit pas le prix d’exécution théorique d’un marché réel, notamment en cas de gap.
            </p>
          </>
        )}
      </section>

      {/* Historique de performance */}
      <Card variant="filled" className="sim-chart-card">
        <div className="card-head">
          <div>
            <p className="eyebrow">Performance</p>
            <h2 className="card-title">Évolution du portefeuille</h2>
          </div>
        </div>
        <PortfolioChart
          snapshots={data.snapshots}
          currency={currency}
          currentValue={view.totalValue}
          range={range}
          onRangeChange={setRange}
          now={now}
        />
        {view.allocations.length > 0 ? (
          <div className="allocation">
            <h3 className="allocation__title">Répartition des positions</h3>
            <ul className="allocation__list">
              {view.allocations.map((item) => (
                <li key={item.assetId}>
                  <span className="allocation__label">
                    <span className="asset-avatar asset-avatar--xs" aria-hidden>{item.label.slice(0, 3)}</span>
                    {ASSET_MAP[item.assetId]?.name ?? item.label}
                  </span>
                  <span className="allocation__bar" aria-hidden>
                    <span style={{ width: `${Math.max(2, item.pct)}%` }} />
                  </span>
                  <span className="allocation__value num">{formatMoney(item.value, currency)} · {item.pct.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Card>

      {levelsPosition ? (
        <LevelsDialog
          key={levelsPosition.id}
          position={levelsPosition}
          currency={currency}
          onClose={() => setLevelsPositionId(null)}
        />
      ) : null}
    </div>
  );
}
