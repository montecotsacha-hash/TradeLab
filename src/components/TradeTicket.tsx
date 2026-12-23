import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Info,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import type { Asset, TradeReason, TransactionType } from '../types';
import { ASSETS, ASSET_MAP, categoryLabel } from '../data/assets';
import { useApp } from '../state/AppContext';
import { useUI } from '../state/UIContext';
import { useMarketData } from '../services/market/MarketDataContext';
import { findConversion, getRequiredFxPairIds } from '../domain/currency';
import { getQuoteStatus } from '../domain/quotes';
import { D, FEE_RATE_PERCENT, Decimal, trimDecimal } from '../domain/decimal';
import { validateAndPreviewTrade, maxBuyQuantityForAsset, type TradeCommand, type TradeExecution } from '../domain/trading';
import {
  formatDateTime,
  formatFxRate,
  formatMoney,
  formatPercent,
  formatPrice,
  formatQuantity,
  formatSignedMoney,
} from '../domain/format';
import { txRoute, navigate } from '../router';
import {
  Button,
  Callout,
  Chip,
  ConfirmDialog,
  DataBadge,
  Overlay,
  SegmentedButtons,
  TextArea,
  TextField,
  cx,
} from './ui';

const SIMULATABLE_ASSETS = ASSETS.filter((asset) => asset.simulatable);
const QUICK_PERCENTS = [25, 50, 75, 100] as const;

interface JournalDraft {
  reasoning: string;
  hypothesis: string;
  objective: string;
  risk: string;
  learned: string;
  confidence: number | null;
}

const EMPTY_JOURNAL: JournalDraft = {
  reasoning: '',
  hypothesis: '',
  objective: '',
  risk: '',
  learned: '',
  confidence: null,
};

function floorQty(value: Decimal, decimals: number): string {
  return trimDecimal(value.toDecimalPlaces(decimals, Decimal.ROUND_DOWN));
}

function TradeReceipt({
  execution,
  onClose,
}: {
  execution: TradeExecution | null;
  onClose: () => void;
}) {
  if (!execution) return null;
  const { transaction, preview, asset } = execution;
  const isBuy = transaction.type === 'buy';
  const currency = transaction.portfolioCurrency;
  const resultText = isBuy
    ? `${formatQuantity(preview.newQuantity)} ${asset.symbol} détenus à un prix moyen de ${formatPrice(preview.newAvgEntry ?? '0', asset.currency, asset.precision)} (résultat latent estimé : ${formatSignedMoney(preview.estimatedUnrealizedPnl, currency)})`
    : `${formatSignedMoney(preview.realizedPnl ?? '0', currency)} (réalisé, frais inclus)${D(preview.newQuantity).gt(0) ? ` · ${formatQuantity(preview.newQuantity)} ${asset.symbol} conservés` : ' · position clôturée'}`;

  return (
    <Overlay
      open
      onClose={onClose}
      variant="dialog"
      size="sm"
      headerIcon={CheckCircle2}
      title={isBuy ? 'Achat simulé enregistré' : 'Vente simulée enregistrée'}
      description="Votre opération fictive est enregistrée dans le journal et le portefeuille a été mis à jour."
      footer={
        <>
          <Button
            variant="outlined"
            icon={Wallet}
            onClick={() => {
              onClose();
              navigate(txRoute(transaction.id));
            }}
          >
            Voir l’opération
          </Button>
          <Button variant="filled" onClick={onClose}>
            Continuer
          </Button>
        </>
      }
    >
      <dl className="summary-list">
        <div>
          <dt>Actif</dt>
          <dd>
            {asset.name} <span className="muted">({asset.symbol})</span>
          </dd>
        </div>
        <div>
          <dt>{isBuy ? 'Quantité achetée' : 'Quantité vendue'}</dt>
          <dd className="num">
            {formatQuantity(transaction.quantity)} {asset.symbol}
          </dd>
        </div>
        <div>
          <dt>Prix simulé</dt>
          <dd className="num">{formatPrice(transaction.price, transaction.priceCurrency, asset.precision)}</dd>
        </div>
        <div>
          <dt>Frais simulés</dt>
          <dd className="num">{formatMoney(transaction.fee, currency)}</dd>
        </div>
        <div>
          <dt>Nouveau solde disponible</dt>
          <dd className="num">{formatMoney(preview.cashAfter, currency)}</dd>
        </div>
        <div>
          <dt>Résultat de l’opération</dt>
          <dd className={cx(isBuy ? '' : D(preview.realizedPnl ?? '0').gte(0) ? 'tone-positive' : 'tone-negative')}>{resultText}</dd>
        </div>
      </dl>
      <div className="receipt-note">
        <Info size={16} aria-hidden />
        <span>
          Transaction fictive enregistrée localement · source : {transaction.quoteSource} · {transaction.quoteIsDemo ? 'DONNÉES SIMULÉES' : 'données de marché'}. Aucun ordre réel n’a été passé.
        </span>
      </div>
    </Overlay>
  );
}

function TicketForm({
  initialAssetId,
  initialSide,
  lockAsset,
  onDone,
  onClose,
}: {
  initialAssetId: string;
  initialSide: TransactionType;
  lockAsset?: boolean;
  onDone: (execution: TradeExecution) => void;
  onClose: () => void;
}) {
  const { data, actions } = useApp();
  const { showToast } = useUI();
  const { quotes, quoteErrors, loadingIds, refreshQuotes, ensureQuotes, now } = useMarketData();

  const initialAsset = ASSET_MAP[initialAssetId];
  const [assetId, setAssetId] = useState(initialAsset?.simulatable ? initialAssetId : SIMULATABLE_ASSETS[0].id);
  const [side, setSide] = useState<TransactionType>(initialSide);
  const [quantity, setQuantity] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');
  const [journal, setJournal] = useState<JournalDraft>(EMPTY_JOURNAL);
  const [journalOpen, setJournalOpen] = useState(false);
  const [touched, setTouched] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const asset: Asset = ASSET_MAP[assetId] ?? SIMULATABLE_ASSETS[0];
  const portfolio = data.portfolio;
  const quote = quotes[assetId] ?? null;
  const status = getQuoteStatus(quote, now);
  const position = data.positions.find((item) => item.assetId === assetId && item.status === 'open') ?? null;
  const conversion = quote && status.usable ? findConversion(asset.currency, portfolio.currency, quotes, now) : null;
  const fxPairs = useMemo(() => getRequiredFxPairIds(asset.currency, portfolio.currency), [asset.currency, portfolio.currency]);
  const refreshIds = useMemo(() => [asset.id, ...fxPairs], [asset.id, fxPairs]);

  // Charge les cotations nécessaires (actif + paires de change).
  useEffect(() => {
    void ensureQuotes(refreshIds);
  }, [refreshIds, ensureQuotes]);

  // Préremplit les niveaux existants lors de l'ouverture sur un actif déjà détenu.
  useEffect(() => {
    const existing = data.positions.find((item) => item.assetId === initialAssetId && item.status === 'open');
    if (existing && initialSide === 'buy') {
      setStopLoss(existing.stopLoss ?? '');
      setTakeProfit(existing.takeProfit ?? '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAssetChange = (nextId: string) => {
    setAssetId(nextId);
    setQuantity('');
    setTouched(false);
    setStopLoss('');
    setTakeProfit('');
    const existing = data.positions.find((item) => item.assetId === nextId && item.status === 'open');
    if (existing && side === 'buy') {
      setStopLoss(existing.stopLoss ?? '');
      setTakeProfit(existing.takeProfit ?? '');
    }
  };

  const handleSideChange = (nextSide: TransactionType) => {
    setSide(nextSide);
    setQuantity('');
    setTouched(false);
  };

  const canBuildCommand = Boolean(asset && quote && status.usable && conversion);
  const command: TradeCommand | null = canBuildCommand && quote && conversion
    ? {
        assetId,
        side,
        quantity,
        price: String(quote.price),
        quoteCurrency: asset.currency,
        conversionRate: conversion.rate,
        quote: {
          source: quote.source,
          collectedAt: quote.collectedAt,
          quoteTime: quote.quoteTime,
          mode: quote.mode,
          isDemo: quote.isDemo,
        },
        ...(side === 'buy'
          ? {
              stopLoss: stopLoss.trim() === '' ? null : stopLoss.trim(),
              takeProfit: takeProfit.trim() === '' ? null : takeProfit.trim(),
            }
          : {}),
        journal: {
          reasoning: journal.reasoning,
          hypothesis: journal.hypothesis,
          objective: journal.objective,
          risk: journal.risk,
          learned: journal.learned,
          confidence: journal.confidence,
        },
      }
    : null;

  const evaluation = useMemo(() => {
    if (!command) return null;
    return validateAndPreviewTrade(data, command, now);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command?.quantity, command?.price, command?.conversionRate, command?.stopLoss, command?.takeProfit, side, assetId, data, now]);

  const preview = evaluation?.ok ? evaluation.resolved.preview : null;
  const error = evaluation && !evaluation.ok ? evaluation.error : null;
  const quantityEmpty = quantity.trim() === '';
  const quantityError = error?.field === 'quantity' && !quantityEmpty ? error.message : null;
  const stopError = error?.field === 'stopLoss' ? error.message : null;
  const takeError = error?.field === 'takeProfit' ? error.message : null;
  const generalError = error && error.field === 'general' ? error.message : null;
  const assetError = error?.field === 'asset' ? error.message : null;
  const canSubmit = Boolean(preview) && !quantityEmpty;

  const refreshAll = async () => {
    await refreshQuotes(refreshIds);
    void ensureQuotes(refreshIds);
  };

  const maxBuy = quote && conversion ? maxBuyQuantityForAsset(portfolio.cash, String(quote.price), conversion.rate, asset.quantityDecimals) : '0';
  const heldQuantity = position ? position.quantity : '0';
  const isRefreshing = refreshIds.some((id) => loadingIds[id]);

  const applyQuickPercent = (percent: number) => {
    setTouched(true);
    if (side === 'buy') {
      if (percent === 100) {
        setQuantity(maxBuy);
      } else {
        setQuantity(floorQty(D(maxBuy).mul(percent).div(100), asset.quantityDecimals));
      }
    } else if (position) {
      if (percent === 100) setQuantity(position.quantity);
      else setQuantity(floorQty(D(position.quantity).mul(percent).div(100), asset.quantityDecimals));
    }
  };

  const handleConfirm = () => {
    if (!command) return;
    const result = actions.applyTrade(command);
    if (!result.ok) {
      showToast(result.error.message, 'error');
      setConfirmOpen(false);
      return;
    }
    setConfirmOpen(false);
    showToast(
      result.execution.preview.side === 'buy' ? 'Achat simulé exécuté. Portefeuille mis à jour.' : 'Vente simulée exécutée. Portefeuille mis à jour.',
      'success',
    );
    onDone(result.execution);
  };

  const existingSL = position?.stopLoss ? formatPrice(position.stopLoss, asset.currency, asset.precision) : null;
  const existingTP = position?.takeProfit ? formatPrice(position.takeProfit, asset.currency, asset.precision) : null;

  return (
    <>
      <Overlay
        open
        onClose={onClose}
        variant="sheet"
        size="lg"
        title={side === 'buy' ? 'Simuler un achat' : 'Simuler une vente'}
        description="Opération fictive au comptant, position longue uniquement. Aucun ordre réel n’est envoyé."
        footer={
          <div className="ticket__footer">
            <Button variant="text" onClick={onClose}>
              Annuler
            </Button>
            <Button
              variant={side === 'buy' ? 'filled' : 'danger'}
              icon={side === 'buy' ? ArrowUpRight : ArrowDownRight}
              disabled={!canSubmit}
              onClick={() => {
                setTouched(true);
                if (canSubmit) setConfirmOpen(true);
              }}
            >
              {side === 'buy' ? 'Vérifier l’achat' : 'Vérifier la vente'}
            </Button>
          </div>
        }
      >
        <div className="ticket">
          <div className="ticket__top">
            <div className="field">
              <label className="field__label" htmlFor="ticket-asset">
                Actif
              </label>
              <div className="field__control field__control--select">
                <select
                  id="ticket-asset"
                  className="field__input field__select"
                  value={assetId}
                  disabled={lockAsset}
                  onChange={(event) => handleAssetChange(event.target.value)}
                >
                  {SIMULATABLE_ASSETS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} · {item.symbol} · {categoryLabel(item.category)}
                    </option>
                  ))}
                </select>
                <svg className="field__chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </div>
            <SegmentedButtons
              label="Sens de l’opération"
              value={side}
              onChange={handleSideChange}
              options={[
                { value: 'buy', label: 'Acheter', icon: ArrowUpRight },
                { value: 'sell', label: 'Vendre', icon: ArrowDownRight },
              ]}
            />
          </div>

          {/* Bloc cotation */}
          {!quote ? (
            <Callout tone={status.kind === 'unavailable' ? 'warning' : 'info'} title="Cotation indisponible pour le moment" icon={AlertTriangle}
              action={
                <Button variant="tonal" size="sm" icon={RefreshCw} loading={isRefreshing} onClick={() => void refreshAll()}>
                  Actualiser
                </Button>
              }
            >
              {quoteErrors[assetId] ?? status.detail} Aucune opération ne peut être simulée sans cotation valide et fraîche.
            </Callout>
          ) : (
            <div className={cx('quote-strip', !status.executable && 'quote-strip--warn')}>
              <div className="quote-strip__price">
                <span className="quote-strip__label">Dernier cours</span>
                <strong className="num">{formatPrice(quote.price, asset.currency, asset.precision)}</strong>
              </div>
              <div className="quote-strip__meta">
                <DataBadge kind={status.kind} label={status.label} title={status.detail} />
                <span className="quote-strip__source">
                  {quote.source} · {formatDateTime(quote.quoteTime)}
                </span>
              </div>
              {!status.executable || isRefreshing ? (
                <Button variant="tonal" size="sm" icon={RefreshCw} loading={isRefreshing} onClick={() => void refreshAll()}>
                  Actualiser
                </Button>
              ) : null}
            </div>
          )}

          {quote && !status.executable ? (
            <Callout tone="warning" title="Cotation trop ancienne pour être exécutée">
              {status.detail} L’opération sera débloquée dès qu’une cotation fraîche sera disponible.
            </Callout>
          ) : null}

          {quote && status.executable && !conversion ? (
            <Callout tone="error" title="Conversion de devise indisponible">
              Aucun taux de change fiable n’est disponible entre {asset.currency} et {portfolio.currency}. TradeLab refuse de simuler l’opération plutôt que d’inventer un taux.
            </Callout>
          ) : null}
          {quote && status.executable && conversion && !conversion.executable ? (
            <Callout tone="warning" title="Taux de change trop ancien">
              Le taux {asset.currency} → {portfolio.currency} ({formatFxRate(conversion.rate)}) est périmé. Actualisez les cours pour convertir l’opération.
            </Callout>
          ) : null}

          {side === 'sell' && !position ? (
            <Callout tone="info" title="Aucune position à vendre">
              Vous ne détenez aucune position sur {asset.name}. Choisissez « Acheter » pour ouvrir une position simulée ou sélectionnez un autre actif.
            </Callout>
          ) : null}

          {/* Quantité */}
          <div className="ticket__quantity">
            <TextField
              label="Quantité"
              value={quantity}
              onValueChange={(value) => {
                setQuantity(value);
                setTouched(true);
              }}
              placeholder={asset.quantityDecimals === 0 ? 'Ex. : 10' : 'Ex. : 0,5'}
              inputMode="decimal"
              autoComplete="off"
              hint={
                side === 'buy'
                  ? `Maximum achetable avec votre solde : ${formatQuantity(maxBuy)} ${asset.symbol} (frais et conversion inclus). ${asset.quantityDecimals === 0 ? 'Quantité entière requise.' : `Jusqu’à ${asset.quantityDecimals} décimale${asset.quantityDecimals > 1 ? 's' : ''}.`}`
                  : `Quantité détenue : ${formatQuantity(heldQuantity)} ${asset.symbol}. Une vente partielle est possible.`
              }
              error={quantityError ?? (touched && quantityEmpty ? 'Saisissez une quantité strictement supérieure à zéro.' : null)}
              suffix={<span className="field__unit">{asset.symbol}</span>}
            />
            <div className="chip-row" role="group" aria-label="Quantité rapide">
              {QUICK_PERCENTS.map((percent) => (
                <Chip
                  key={percent}
                  className="chip--quick"
                  onClick={() => applyQuickPercent(percent)}
                  title={side === 'buy' ? `${percent} % du maximum achetable` : `${percent} % de la position`}
                >
                  {percent === 100 ? (side === 'buy' ? 'Max' : 'Tout') : `${percent} %`}
                </Chip>
              ))}
            </div>
          </div>

          {/* Stop-loss / take-profit */}
          {side === 'buy' ? (
            <div className="ticket__levels">
              <div className="ticket__levels-head">
                <ShieldCheck size={17} aria-hidden />
                <h3>Niveaux de sécurité (facultatifs)</h3>
              </div>
              <div className="ticket__levels-grid">
                <TextField
                  label="Stop-loss"
                  optional
                  value={stopLoss}
                  onValueChange={setStopLoss}
                  placeholder="Prix de sortie en cas de baisse"
                  inputMode="decimal"
                  autoComplete="off"
                  error={stopError}
                  suffix={<span className="field__unit">{asset.currency}</span>}
                />
                <TextField
                  label="Take-profit"
                  optional
                  value={takeProfit}
                  onValueChange={setTakeProfit}
                  placeholder="Objectif de gain"
                  inputMode="decimal"
                  autoComplete="off"
                  error={takeError}
                  suffix={<span className="field__unit">{asset.currency}</span>}
                />
              </div>
              <p className="field__hint">
                {position && (existingSL || existingTP)
                  ? `Niveaux actuels : stop-loss ${existingSL ?? 'aucun'} · take-profit ${existingTP ?? 'aucun'}. Laissez vide pour retirer un niveau.`
                  : 'Stop-loss inférieur et take-profit supérieur au prix d’exécution pour une position longue. Le déclenchement simulé ne garantit pas un prix réel.'}
              </p>
            </div>
          ) : position ? (
            <p className="ticket__levels-note">
              <ShieldCheck size={16} aria-hidden /> Niveaux actuels : stop-loss {existingSL ?? 'aucun'} · take-profit {existingTP ?? 'aucun'}. Une vente partielle les conserve ; une vente totale clôture la position.
            </p>
          ) : null}

          {/* Aperçu des calculs */}
          {preview ? (
            <section className="ticket__preview" aria-label="Aperçu du calcul">
              <h3 className="ticket__preview-title">Calcul automatique</h3>
              <dl className="summary-list summary-list--compact">
                <div>
                  <dt>Montant de l’opération</dt>
                  <dd className="num">
                    {formatMoney(preview.amountPortfolio, portfolio.currency)}
                    {asset.currency !== portfolio.currency ? (
                      <span className="summary-sub">
                        soit {formatPrice(preview.amountQuote, asset.currency, asset.precision)} au taux de {conversion ? formatFxRate(conversion.rate) : '—'}
                      </span>
                    ) : null}
                  </dd>
                </div>
                <div>
                  <dt>Frais simulés ({FEE_RATE_PERCENT})</dt>
                  <dd className="num">{formatMoney(preview.fee, portfolio.currency)}</dd>
                </div>
                <div>
                  <dt>Solde disponible après opération</dt>
                  <dd className="num">{formatMoney(preview.cashAfter, portfolio.currency)}</dd>
                </div>
                {side === 'buy' ? (
                  <>
                    <div>
                      <dt>Prix moyen d’entrée après achat</dt>
                      <dd className="num">{formatPrice(preview.newAvgEntry ?? '0', asset.currency, asset.precision)}</dd>
                    </div>
                    <div>
                      <dt>Quantité détenue après opération</dt>
                      <dd className="num">
                        {formatQuantity(preview.newQuantity)} {asset.symbol}
                      </dd>
                    </div>
                    <div>
                      <dt>Résultat latent estimé au prix d’exécution</dt>
                      <dd className={cx('num', D(preview.estimatedUnrealizedPnl).gte(0) ? 'tone-positive' : 'tone-negative')}>
                        {formatSignedMoney(preview.estimatedUnrealizedPnl, portfolio.currency)}
                        {preview.estimatedUnrealizedPct !== null ? ` (${formatPercent(preview.estimatedUnrealizedPct, { signed: true })})` : ''}
                      </dd>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <dt>Quantité restante après vente</dt>
                      <dd className="num">
                        {formatQuantity(preview.newQuantity)} {asset.symbol}
                        {D(preview.newQuantity).eq(0) ? ' · position clôturée' : ''}
                      </dd>
                    </div>
                    <div>
                      <dt>Résultat réalisé estimé (frais inclus)</dt>
                      <dd className={cx('num', D(preview.realizedPnl ?? '0').gte(0) ? 'tone-positive' : 'tone-negative')}>
                        {formatSignedMoney(preview.realizedPnl ?? '0', portfolio.currency)}
                      </dd>
                    </div>
                  </>
                )}
              </dl>
              {conversion && conversion.path.length > 2 ? (
                <p className="ticket__fx-path">Conversion via {conversion.path.length} paires Forex disponibles.</p>
              ) : null}
            </section>
          ) : null}

          {generalError && !quantityError ? <Callout tone="error">{generalError}</Callout> : null}
          {assetError ? <Callout tone="error">{assetError}</Callout> : null}

          {/* Analyse personnelle */}
          <div className="ticket__journal">
            <button type="button" className="ticket__journal-toggle" aria-expanded={journalOpen} onClick={() => setJournalOpen((open) => !open)}>
              <span>
                <strong>Analyse personnelle</strong>
                <span className="muted"> facultative — pourquoi cette opération ?</span>
              </span>
              <span className="ticket__journal-state">{journalOpen ? 'Masquer' : 'Ajouter'}</span>
            </button>
            {journalOpen ? (
              <div className="ticket__journal-body">
                <TextArea
                  label="Pourquoi ai-je pris cette position ?"
                  optional
                  rows={2}
                  value={journal.reasoning}
                  onValueChange={(value) => setJournal({ ...journal, reasoning: value })}
                  placeholder="Ce que j’ai observé et qui motive ma décision."
                />
                <div className="ticket__journal-grid">
                  <TextArea
                    label="Mon hypothèse"
                    optional
                    rows={2}
                    value={journal.hypothesis}
                    onValueChange={(value) => setJournal({ ...journal, hypothesis: value })}
                    placeholder="Ce que je pense qu’il va se passer."
                  />
                  <TextArea
                    label="Mon objectif"
                    optional
                    rows={2}
                    value={journal.objective}
                    onValueChange={(value) => setJournal({ ...journal, objective: value })}
                    placeholder="Gain visé, durée envisagée."
                  />
                  <TextArea
                    label="Risque identifié"
                    optional
                    rows={2}
                    value={journal.risk}
                    onValueChange={(value) => setJournal({ ...journal, risk: value })}
                    placeholder="Ce qui invaliderait mon scénario."
                  />
                  <TextArea
                    label="Ce que j’ai appris (souvent après la sortie)"
                    optional
                    rows={2}
                    value={journal.learned}
                    onValueChange={(value) => setJournal({ ...journal, learned: value })}
                    placeholder="À compléter dans le journal après l’opération."
                  />
                </div>
                <div className="confidence-picker">
                  <span className="confidence-picker__label">Confiance dans ma décision (facultatif)</span>
                  <div className="chip-row" role="group" aria-label="Niveau de confiance de 1 à 5">
                    {[1, 2, 3, 4, 5].map((level) => (
                      <button
                        key={level}
                        type="button"
                        className={cx('confidence-dot', journal.confidence === level && 'is-selected')}
                        aria-pressed={journal.confidence === level}
                        aria-label={`Confiance ${level} sur 5`}
                        onClick={() => setJournal({ ...journal, confidence: journal.confidence === level ? null : level })}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                  <p className="field__hint">1 = très incertain · 5 = très confiant. La confiance n’est pas une probabilité de réussite.</p>
                </div>
              </div>
            ) : null}
          </div>

          <p className="ticket__disclaimer">
            Les opérations sont fictives et ne constituent pas des transactions réelles ni des conseils financiers. Les résultats simulés ne préjugent pas des résultats obtenus sur les marchés.
          </p>
        </div>
      </Overlay>

      <ConfirmDialog
        open={confirmOpen && Boolean(preview)}
        title={side === 'buy' ? 'Confirmer l’achat simulé' : 'Confirmer la vente simulée'}
        cancelLabel="Modifier"
        confirmLabel={side === 'buy' ? 'Confirmer l’achat' : 'Confirmer la vente'}
        tone={side === 'buy' ? 'primary' : 'danger'}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
      >
        {preview && quote ? (
          <>
            <dl className="summary-list">
              <div>
                <dt>Actif</dt>
                <dd>
                  {asset.name} <span className="muted">({asset.symbol})</span>
                </dd>
              </div>
              <div>
                <dt>Quantité</dt>
                <dd className="num">
                  {formatQuantity(preview.quantity)} {asset.symbol}
                </dd>
              </div>
              <div>
                <dt>Prix simulé</dt>
                <dd className="num">{formatPrice(preview.price, asset.currency, asset.precision)}</dd>
              </div>
              <div>
                <dt>Frais simulés</dt>
                <dd className="num">{formatMoney(preview.fee, portfolio.currency)}</dd>
              </div>
              <div>
                <dt>Nouveau solde</dt>
                <dd className="num">{formatMoney(preview.cashAfter, portfolio.currency)}</dd>
              </div>
              <div>
                <dt>Résultat de l’opération</dt>
                <dd>
                  {side === 'buy'
                    ? `Position : ${formatQuantity(preview.newQuantity)} ${asset.symbol} · prix moyen ${formatPrice(preview.newAvgEntry ?? '0', asset.currency, asset.precision)} · latent estimé ${formatSignedMoney(preview.estimatedUnrealizedPnl, portfolio.currency)}`
                    : `Réalisé estimé : ${formatSignedMoney(preview.realizedPnl ?? '0', portfolio.currency)}${D(preview.newQuantity).eq(0) ? ' · position clôturée' : ` · ${formatQuantity(preview.newQuantity)} ${asset.symbol} restants`}`}
                </dd>
              </div>
            </dl>
            <div className="receipt-note">
              <Info size={16} aria-hidden />
              <span>
                {quote.isDemo
                  ? 'Opération exécutée sur des DONNÉES SIMULÉES, au dernier cours du moteur de démonstration.'
                  : 'Opération exécutée au dernier cours disponible (temps réel ou différé selon la source).'}{' '}
                Frais de {FEE_RATE_PERCENT} inclus.
              </span>
            </div>
          </>
        ) : null}
      </ConfirmDialog>
    </>
  );
}

export function TradeTicket() {
  const { ticket, closeTicket } = useUI();
  const [receipt, setReceipt] = useState<TradeExecution | null>(null);
  const [ticketKey, setTicketKey] = useState(0);
  const [seenTicket, setSeenTicket] = useState<typeof ticket>(null);

  if (ticket && ticket !== seenTicket) {
    setSeenTicket(ticket);
    setTicketKey((key) => key + 1);
  }

  const handleClose = () => {
    setSeenTicket(null);
    closeTicket();
  };

  return (
    <>
      {ticket ? (
        <TicketForm
          key={ticketKey}
          initialAssetId={ticket.assetId}
          initialSide={ticket.side ?? 'buy'}
          lockAsset={ticket.lockAsset}
          onClose={handleClose}
          onDone={(execution) => {
            setReceipt(execution);
            handleClose();
          }}
        />
      ) : null}
      <TradeReceipt execution={receipt} onClose={() => setReceipt(null)} />
    </>
  );
}

// Export utilitaire pour les tests ouverts (construit une commande de vente simple).
export function buildSimpleSellCommand(
  asset: Asset,
  quantity: string,
  price: string,
  conversionRate: string,
  quoteMeta: TradeCommand['quote'],
  reason: TradeReason = 'manual',
): TradeCommand {
  return {
    assetId: asset.id,
    side: 'sell',
    quantity,
    price,
    quoteCurrency: asset.currency,
    conversionRate,
    quote: quoteMeta,
    reason,
  };
}
