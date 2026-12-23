import type {
  AppData,
  Asset,
  JournalEntry,
  MarketQuote,
  PortfolioSnapshot,
  Position,
  QuoteMode,
  TradeReason,
  Transaction,
  TransactionType,
} from '../types';
import { getAsset } from '../data/assets';
import {
  D,
  Decimal,
  FEE_RATE,
  parseDecimalInput,
  roundMoney,
  significantDecimals,
  trimDecimal,
  moneyString,
  maxBuyQuantity,
} from './decimal';
import { getQuoteStatusFromMeta, type QuoteFreshnessInput } from './quotes';
import { findConversion } from './currency';
import { formatMoney, formatQuantity } from './format';

export type TradeErrorCode =
  | 'ASSET_NOT_FOUND'
  | 'ASSET_NOT_SIMULATABLE'
  | 'INVALID_QUANTITY'
  | 'INVALID_PRICE'
  | 'QUOTE_CURRENCY_MISMATCH'
  | 'QUOTE_UNAVAILABLE'
  | 'QUOTE_STALE'
  | 'INSUFFICIENT_FUNDS'
  | 'NO_POSITION'
  | 'INSUFFICIENT_QUANTITY'
  | 'INVALID_CONVERSION'
  | 'INVALID_STOP_LOSS'
  | 'INVALID_TAKE_PROFIT'
  | 'INVALID_CONFIDENCE'
  | 'LEVELS_UNAVAILABLE'
  | 'POSITION_NOT_FOUND';

export type TradeField = 'asset' | 'side' | 'quantity' | 'stopLoss' | 'takeProfit' | 'general';

export interface TradeError {
  code: TradeErrorCode;
  message: string;
  field: TradeField;
}

export interface TradeQuoteMeta extends QuoteFreshnessInput {
  source: string;
}

/**
 * Extrait les métadonnées de fraîcheur d'une cotation pour construire une commande
 * (ticket manuel ou sortie automatique stop-loss / take-profit).
 */
export function quoteMetaFromQuote(quote: MarketQuote): TradeQuoteMeta {
  return {
    source: quote.source,
    collectedAt: quote.collectedAt,
    quoteTime: quote.quoteTime,
    freshnessBasis: quote.freshnessBasis,
    mode: quote.mode,
    isDemo: quote.isDemo,
  };
}

export interface TradeCommand {
  assetId: string;
  side: TransactionType;
  quantity: string;
  price: string;
  quoteCurrency: string;
  conversionRate: string;
  quote: TradeQuoteMeta;
  /** undefined = conserver les niveaux existants (achat) ; null/chaîne vide = effacer. */
  stopLoss?: string | null;
  takeProfit?: string | null;
  reason?: TradeReason;
  journal?: {
    reasoning?: string;
    hypothesis?: string;
    objective?: string;
    risk?: string;
    confidence?: number | null;
    learned?: string;
  };
}

export interface TradePreview {
  side: TransactionType;
  quantity: string;
  price: string;
  amountQuote: string;
  amountPortfolio: string;
  fee: string;
  netCashFlow: string;
  cashAfter: string;
  currentQuantity: string;
  newQuantity: string;
  currentAvgEntry: string | null;
  newAvgEntry: string | null;
  newCostBasis: string;
  /** Valeur de la position après opération au prix d'exécution courant. */
  estimatedPositionValue: string;
  estimatedUnrealizedPnl: string;
  estimatedUnrealizedPct: number | null;
  /** Résultat réalisé estimé (vente uniquement). */
  realizedPnl: string | null;
}

export interface ResolvedTrade {
  asset: Asset;
  quantity: Decimal;
  price: Decimal;
  rate: Decimal;
  preview: TradePreview;
  stopLoss: string | null;
  takeProfit: string | null;
}

export type ResolvedTradeResult = { ok: true; resolved: ResolvedTrade } | { ok: false; error: TradeError };

export interface TradeExecutionContext {
  nowIso: string;
  nowMs: number;
  txId: string;
  journalId: string;
  positionId: string;
}

export interface TradeExecution {
  data: AppData;
  transaction: Transaction;
  journalEntry: JournalEntry;
  preview: TradePreview;
  asset: Asset;
}

export type TradeExecutionResult =
  | { ok: true; data: AppData; execution: TradeExecution }
  | { ok: false; error: TradeError };

function fail(code: TradeErrorCode, message: string, field: TradeField = 'general'): { ok: false; error: TradeError } {
  return { ok: false, error: { code, message, field } };
}

function averagePnlPercent(pnl: Decimal, costBasis: Decimal): number | null {
  if (costBasis.lte(0)) return null;
  return Number(pnl.div(costBasis).mul(100).toFixed(2));
}

type LevelResolution =
  | { ok: true; provided: boolean; raw: string | null }
  | { ok: false; error: TradeError };

function resolveLevelInput(
  input: string | null | undefined,
  fallback: string | null,
  label: 'stop-loss' | 'take-profit',
  field: 'stopLoss' | 'takeProfit',
  code: TradeErrorCode,
): LevelResolution {
  const effective = input === undefined ? fallback : input;
  const provided = input !== undefined;
  if (effective === null || effective === undefined || effective.trim() === '') {
    return { ok: true, provided, raw: null };
  }
  const parsed = parseDecimalInput(effective);
  if (!parsed || !parsed.isFinite() || parsed.lte(0)) {
    return fail(code, `Le ${label} doit être un nombre strictement positif.`, field) as { ok: false; error: TradeError };
  }
  return { ok: true, provided, raw: trimDecimal(parsed) };
}

/** Valide une opération et calcule tous ses montants sans modifier l'état. */
export function validateAndPreviewTrade(data: AppData, cmd: TradeCommand, nowMs: number): ResolvedTradeResult {
  const asset = getAsset(cmd.assetId);
  if (!asset) return fail('ASSET_NOT_FOUND', "Cet actif est introuvable dans le catalogue.", 'asset');
  if (!asset.simulatable) {
    return fail(
      'ASSET_NOT_SIMULATABLE',
      `La simulation n’est pas encore disponible pour ${asset.name}. Vous pouvez suivre sa cotation et consulter son historique.`,
      'asset',
    );
  }

  const quantity = parseDecimalInput(cmd.quantity);
  if (!quantity || !quantity.isFinite() || quantity.lte(0)) {
    return fail('INVALID_QUANTITY', 'La quantité doit être un nombre strictement supérieur à zéro.', 'quantity');
  }
  if (significantDecimals(quantity) > asset.quantityDecimals) {
    return fail(
      'INVALID_QUANTITY',
      asset.quantityDecimals === 0
        ? `La quantité doit être un nombre entier pour ${asset.name}.`
        : `La quantité doit comporter au maximum ${asset.quantityDecimals} décimale${asset.quantityDecimals > 1 ? 's' : ''} pour ${asset.name}.`,
      'quantity',
    );
  }

  const price = parseDecimalInput(cmd.price);
  if (!price || !price.isFinite() || price.lte(0)) {
    return fail('INVALID_PRICE', `Le prix d’exécution de ${asset.name} est invalide.`, 'general');
  }
  if (cmd.quoteCurrency !== asset.currency) {
    return fail('QUOTE_CURRENCY_MISMATCH', `La devise de cotation reçue ne correspond pas à celle de ${asset.name}.`, 'general');
  }

  const quoteStatus = getQuoteStatusFromMeta(cmd.quote, nowMs);
  if (!quoteStatus.executable) {
    if (quoteStatus.kind === 'stale') {
      return fail(
        'QUOTE_STALE',
        `La cotation de ${asset.name} est trop ancienne pour être utilisée. Actualisez les cours avant de simuler une opération.`,
      );
    }
    return fail('QUOTE_UNAVAILABLE', `Aucune cotation valide n’est disponible pour ${asset.name} pour le moment.`);
  }

  const rate = parseDecimalInput(cmd.conversionRate);
  if (!rate || !rate.isFinite() || rate.lte(0)) {
    return fail(
      'INVALID_CONVERSION',
      `Taux de change indisponible entre ${asset.currency} et ${data.portfolio.currency}. Impossible de valoriser cette opération sans invention de cours.`,
    );
  }

  const portfolio = data.portfolio;
  const cash = D(portfolio.cash);
  const existingPosition = data.positions.find((position) => position.assetId === asset.id && position.status === 'open');

  // Niveaux stop-loss / take-profit : seuls les achats manuels les définissent ou les modifient.
  let effectiveSl: string | null = existingPosition?.stopLoss ?? null;
  let effectiveTp: string | null = existingPosition?.takeProfit ?? null;
  if (cmd.side === 'buy' && (cmd.reason ?? 'manual') === 'manual') {
    const sl = resolveLevelInput(cmd.stopLoss, existingPosition?.stopLoss ?? null, 'stop-loss', 'stopLoss', 'INVALID_STOP_LOSS');
    if (!sl.ok) return sl;
    const tp = resolveLevelInput(cmd.takeProfit, existingPosition?.takeProfit ?? null, 'take-profit', 'takeProfit', 'INVALID_TAKE_PROFIT');
    if (!tp.ok) return tp;
    if (sl.raw !== null && D(sl.raw).gte(price)) {
      return fail(
        'INVALID_STOP_LOSS',
        'Le stop-loss doit être strictement inférieur au prix d’exécution pour une position longue.',
        'stopLoss',
      );
    }
    if (tp.raw !== null && D(tp.raw).lte(price)) {
      return fail(
        'INVALID_TAKE_PROFIT',
        'Le take-profit doit être strictement supérieur au prix d’exécution pour une position longue.',
        'takeProfit',
      );
    }
    effectiveSl = sl.raw;
    effectiveTp = tp.raw;
  }

  const amountQuote = quantity.mul(price);
  const amountPortfolio = roundMoney(amountQuote.mul(rate));
  const fee = roundMoney(amountPortfolio.mul(FEE_RATE));
  const qty0 = existingPosition ? D(existingPosition.quantity) : new Decimal(0);
  const avg0 = existingPosition ? D(existingPosition.avgEntryPrice) : new Decimal(0);
  const cost0 = existingPosition ? D(existingPosition.costBasis) : new Decimal(0);

  if (cmd.side === 'buy') {
    const totalCost = amountPortfolio.plus(fee);
    if (totalCost.gt(cash)) {
      return fail(
        'INSUFFICIENT_FUNDS',
        `Solde insuffisant : cette opération coûte ${formatMoney(totalCost, portfolio.currency)} (frais inclus) alors que ${formatMoney(cash, portfolio.currency)} sont disponibles.`,
      );
    }

    const newQuantity = qty0.plus(quantity);
    const newAvgEntry = qty0.gt(0) ? qty0.mul(avg0).plus(quantity.mul(price)).div(newQuantity) : price;
    const newCostBasis = roundMoney(cost0.plus(totalCost));
    const cashAfter = roundMoney(cash.minus(totalCost));
    const estimatedPositionValue = roundMoney(newQuantity.mul(price).mul(rate));
    const estimatedUnrealized = roundMoney(estimatedPositionValue.minus(newCostBasis));

    const preview: TradePreview = {
      side: 'buy',
      quantity: trimDecimal(quantity),
      price: trimDecimal(price),
      amountQuote: trimDecimal(amountQuote),
      amountPortfolio: moneyString(amountPortfolio),
      fee: moneyString(fee),
      netCashFlow: moneyString(totalCost.negated()),
      cashAfter: moneyString(cashAfter),
      currentQuantity: trimDecimal(qty0),
      newQuantity: trimDecimal(newQuantity),
      currentAvgEntry: existingPosition ? existingPosition.avgEntryPrice : null,
      newAvgEntry: trimDecimal(newAvgEntry.toSignificantDigits(12)),
      newCostBasis: moneyString(newCostBasis),
      estimatedPositionValue: moneyString(estimatedPositionValue),
      estimatedUnrealizedPnl: moneyString(estimatedUnrealized),
      estimatedUnrealizedPct: averagePnlPercent(estimatedUnrealized, newCostBasis),
      realizedPnl: null,
    };

    return {
      ok: true,
      resolved: { asset, quantity, price, rate, preview, stopLoss: effectiveSl, takeProfit: effectiveTp },
    };
  }

  // Vente
  if (!existingPosition) {
    return fail('NO_POSITION', `Vous ne détenez aucune position sur ${asset.name}.`, 'asset');
  }
  if (quantity.gt(qty0)) {
    return fail(
      'INSUFFICIENT_QUANTITY',
      `Quantité insuffisante : vous détenez ${formatQuantity(qty0)} ${asset.symbol} sur ${asset.name}.`,
      'quantity',
    );
  }

  const netProceeds = roundMoney(amountPortfolio.minus(fee));
  const fullExit = quantity.eq(qty0);
  const ratio = quantity.div(qty0);
  const allocatedCost = fullExit ? roundMoney(cost0) : roundMoney(cost0.mul(ratio));
  const remainingCost = fullExit ? new Decimal(0) : roundMoney(cost0.minus(allocatedCost));
  const newQuantity = fullExit ? new Decimal(0) : qty0.minus(quantity);
  const cashAfter = roundMoney(cash.plus(netProceeds));
  const realized = roundMoney(netProceeds.minus(allocatedCost));
  const estimatedPositionValue = roundMoney(newQuantity.mul(price).mul(rate));
  const estimatedUnrealized = fullExit ? new Decimal(0) : roundMoney(estimatedPositionValue.minus(remainingCost));

  const preview: TradePreview = {
    side: 'sell',
    quantity: trimDecimal(quantity),
    price: trimDecimal(price),
    amountQuote: trimDecimal(amountQuote),
    amountPortfolio: moneyString(amountPortfolio),
    fee: moneyString(fee),
    netCashFlow: moneyString(netProceeds),
    cashAfter: moneyString(cashAfter),
    currentQuantity: trimDecimal(qty0),
    newQuantity: trimDecimal(newQuantity),
    currentAvgEntry: existingPosition.avgEntryPrice,
    newAvgEntry: fullExit ? null : existingPosition.avgEntryPrice,
    newCostBasis: moneyString(remainingCost),
    estimatedPositionValue: moneyString(estimatedPositionValue),
    estimatedUnrealizedPnl: moneyString(estimatedUnrealized),
    estimatedUnrealizedPct: fullExit ? null : averagePnlPercent(estimatedUnrealized, remainingCost),
    realizedPnl: moneyString(realized),
  };

  return {
    ok: true,
    resolved: { asset, quantity, price, rate, preview, stopLoss: effectiveSl, takeProfit: effectiveTp },
  };
}

/** Calcule uniquement l'aperçu (utilisé par le formulaire). */
export function previewTrade(
  data: AppData,
  cmd: TradeCommand,
  nowMs: number,
): { ok: true; preview: TradePreview } | { ok: false; error: TradeError } {
  const resolved = validateAndPreviewTrade(data, cmd, nowMs);
  if (!resolved.ok) return resolved;
  return { ok: true, preview: resolved.resolved.preview };
}

function cleanText(value: string | undefined, maxLength = 4000): string {
  return (value ?? '').trim().slice(0, maxLength);
}

function normalizeConfidence(value: number | null | undefined): { ok: true; value: number | null } | { ok: false } {
  if (value === null || value === undefined) return { ok: true, value: null };
  if (!Number.isInteger(value) || value < 1 || value > 5) return { ok: false };
  return { ok: true, value };
}

/**
 * Applique une opération simulée à une copie des données.
 * Toutes les écritures comptables sont faites en Decimal et arrondies au centime.
 */
export function applyTradeCommand(
  data: AppData,
  cmd: TradeCommand,
  ctx: TradeExecutionContext,
): TradeExecutionResult {
  const resolved = validateAndPreviewTrade(data, cmd, ctx.nowMs);
  if (!resolved.ok) return resolved;

  const { asset, quantity, price, rate, preview, stopLoss, takeProfit } = resolved.resolved;
  const portfolio = data.portfolio;
  const existing = data.positions.find((position) => position.assetId === asset.id && position.status === 'open');
  const qty0 = existing ? D(existing.quantity) : new Decimal(0);
  const cost0 = existing ? D(existing.costBasis) : new Decimal(0);
  const fees0 = existing ? D(existing.entryFees) : new Decimal(0);
  const reason: TradeReason = cmd.reason ?? 'manual';

  const confidence = normalizeConfidence(cmd.journal?.confidence);
  if (!confidence.ok) {
    return fail('INVALID_CONFIDENCE', 'La confiance doit être un entier compris entre 1 et 5.', 'general');
  }

  const amountQuote = trimDecimal(quantity.mul(price));
  const amountPortfolio = D(preview.amountPortfolio);
  const fee = D(preview.fee);
  const netCashFlow = D(preview.netCashFlow);
  const isBuy = cmd.side === 'buy';

  let positionAfter: Position | null;
  let positionsAfter: Position[];

  if (isBuy) {
    const newQuantity = qty0.plus(quantity);
    const newAvgEntry = preview.newAvgEntry as string;
    const newFees = roundMoney(fees0.plus(fee));
    const newCostBasis = D(preview.newCostBasis);
    if (existing) {
      positionAfter = {
        ...existing,
        quantity: preview.newQuantity,
        avgEntryPrice: newAvgEntry,
        entryFees: moneyString(newFees),
        costBasis: moneyString(newCostBasis),
        stopLoss,
        takeProfit,
        updatedAt: ctx.nowIso,
      };
      positionsAfter = data.positions.map((position) => (position.id === existing.id ? positionAfter as Position : position));
    } else {
      positionAfter = {
        id: ctx.positionId,
        assetId: asset.id,
        quantity: preview.newQuantity,
        avgEntryPrice: newAvgEntry,
        entryFees: moneyString(newFees),
        costBasis: moneyString(newCostBasis),
        openedAt: ctx.nowIso,
        updatedAt: ctx.nowIso,
        status: 'open',
        stopLoss,
        takeProfit,
      };
      positionsAfter = [...data.positions, positionAfter];
    }
  } else {
    if (!existing) return fail('NO_POSITION', `Vous ne détenez aucune position sur ${asset.name}.`, 'asset');
    const fullExit = quantity.eq(qty0);
    if (fullExit) {
      positionAfter = null;
      positionsAfter = data.positions.filter((position) => position.id !== existing.id);
    } else {
      const ratio = quantity.div(qty0);
      const remainingQty = preview.newQuantity;
      const allocatedCost = roundMoney(cost0.mul(ratio));
      const remainingCost = roundMoney(cost0.minus(allocatedCost));
      const allocatedFees = roundMoney(fees0.mul(ratio));
      const remainingFees = roundMoney(fees0.minus(allocatedFees));
      positionAfter = {
        ...existing,
        quantity: remainingQty,
        costBasis: moneyString(remainingCost),
        entryFees: moneyString(remainingFees.lt(0) ? 0 : remainingFees),
        updatedAt: ctx.nowIso,
      };
      positionsAfter = data.positions.map((position) => (position.id === existing.id ? positionAfter as Position : position));
    }
  }

  const quantityBefore = trimDecimal(qty0);
  const quantityAfter = preview.newQuantity;
  const entryPriceForSell = !isBuy && existing ? existing.avgEntryPrice : null;
  const holdingDurationMs =
    !isBuy && existing ? Math.max(0, ctx.nowMs - Date.parse(existing.openedAt)) : null;

  const transaction: Transaction = {
    id: ctx.txId,
    assetId: asset.id,
    type: cmd.side,
    quantity: preview.quantity,
    price: preview.price,
    priceCurrency: asset.currency,
    amountQuote,
    conversionRate: trimDecimal(rate),
    amountPortfolio: moneyString(amountPortfolio),
    fee: moneyString(fee),
    netCashFlow: moneyString(netCashFlow),
    realizedPnl: isBuy ? '0.00' : (preview.realizedPnl as string),
    portfolioCurrency: portfolio.currency,
    date: ctx.nowIso,
    positionId: existing?.id ?? ctx.positionId,
    entryPrice: isBuy ? null : entryPriceForSell,
    exitPrice: isBuy ? null : preview.price,
    holdingDurationMs,
    reason,
    quantityBefore,
    quantityAfter,
    quoteSource: cmd.quote.source,
    quoteMode: cmd.quote.mode,
    quoteTime: cmd.quote.quoteTime,
    quoteIsDemo: cmd.quote.isDemo,
  };

  const journalEntry: JournalEntry = {
    id: ctx.journalId,
    transactionId: transaction.id,
    reasoning: cleanText(cmd.journal?.reasoning),
    hypothesis: cleanText(cmd.journal?.hypothesis),
    objective: cleanText(cmd.journal?.objective),
    risk: cleanText(cmd.journal?.risk),
    confidence: confidence.value,
    learned: cleanText(cmd.journal?.learned),
    comments: [],
    screenshotDataUrl: null,
    screenshotName: null,
    createdAt: ctx.nowIso,
    updatedAt: ctx.nowIso,
  };

  const nextData: AppData = {
    ...data,
    portfolio: {
      ...portfolio,
      cash: preview.cashAfter,
      updatedAt: ctx.nowIso,
    },
    positions: positionsAfter,
    transactions: [transaction, ...data.transactions],
    journal: [journalEntry, ...data.journal],
    contentUpdatedAt: ctx.nowIso,
  };

  return {
    ok: true,
    data: nextData,
    execution: { data: nextData, transaction, journalEntry, preview, asset },
  };
}

// ── Niveaux stop-loss / take-profit sur une position existante ───────────────

export interface PositionLevelsInput {
  stopLoss: string | null;
  takeProfit: string | null;
}

export type PositionLevelsResult =
  | { ok: true; data: AppData; position: Position }
  | { ok: false; error: TradeError };

export function updatePositionLevels(
  data: AppData,
  positionId: string,
  levels: PositionLevelsInput,
  referencePrice: string | null,
  nowIso: string,
): PositionLevelsResult {
  const position = data.positions.find((item) => item.id === positionId);
  if (!position) return fail('POSITION_NOT_FOUND', 'Cette position est introuvable ou déjà clôturée.', 'general');
  const asset = getAsset(position.assetId);
  if (!asset) return fail('ASSET_NOT_FOUND', 'Actif introuvable.', 'asset');

  const sl = resolveLevelInput(levels.stopLoss, null, 'stop-loss', 'stopLoss', 'INVALID_STOP_LOSS');
  if (!sl.ok) return sl;
  const tp = resolveLevelInput(levels.takeProfit, null, 'take-profit', 'takeProfit', 'INVALID_TAKE_PROFIT');
  if (!tp.ok) return tp;

  if (sl.raw !== null || tp.raw !== null) {
    const ref = referencePrice ? parseDecimalInput(referencePrice) : null;
    if (!ref || !ref.isFinite() || ref.lte(0)) {
      return fail(
        'LEVELS_UNAVAILABLE',
        'Cotation indisponible : impossible de vérifier les niveaux par rapport au prix actuel.',
        'general',
      );
    }
    if (sl.raw !== null && D(sl.raw).gte(ref)) {
      return fail('INVALID_STOP_LOSS', 'Le stop-loss doit être inférieur au prix actuel pour une position longue.', 'stopLoss');
    }
    if (tp.raw !== null && D(tp.raw).lte(ref)) {
      return fail('INVALID_TAKE_PROFIT', 'Le take-profit doit être supérieur au prix actuel pour une position longue.', 'takeProfit');
    }
  }

  const updated: Position = {
    ...position,
    stopLoss: sl.raw,
    takeProfit: tp.raw,
    updatedAt: nowIso,
  };

  return {
    ok: true,
    position: updated,
    data: {
      ...data,
      positions: data.positions.map((item) => (item.id === positionId ? updated : item)),
      contentUpdatedAt: nowIso,
    },
  };
}

// ── Surveillance des niveaux ────────────────────────────────────────────────

export interface RiskTrigger {
  positionId: string;
  assetId: string;
  trigger: 'stop_loss' | 'take_profit';
  level: string;
  quantity: string;
  quote: MarketQuote;
  conversionRate: string;
}

export interface RiskPause {
  positionId: string;
  assetId: string;
  reason: string;
}

export interface RiskEvaluation {
  triggers: RiskTrigger[];
  paused: RiskPause[];
}

/**
 * Évalue les niveaux stop-loss / take-profit avec les cotations disponibles.
 * Une cotation périmée ou indisponible met la surveillance en pause : aucun prix n'est inventé.
 * En cas de gap, l'exécution simulée se fait au prix courant, pas au niveau théorique.
 */
export function evaluateRiskTriggers(
  data: Pick<AppData, 'positions' | 'portfolio'>,
  quotes: Record<string, MarketQuote | undefined>,
  nowMs: number,
): RiskEvaluation {
  const triggers: RiskTrigger[] = [];
  const paused: RiskPause[] = [];

  for (const position of data.positions) {
    if (position.stopLoss === null && position.takeProfit === null) continue;
    const asset = getAsset(position.assetId);
    if (!asset) {
      paused.push({ positionId: position.id, assetId: position.assetId, reason: 'Actif introuvable dans le catalogue.' });
      continue;
    }
    const quote = quotes[asset.id];
    const status = getQuoteStatusFromMeta(quote, nowMs);
    if (!quote || !status.executable) {
      paused.push({
        positionId: position.id,
        assetId: asset.id,
        reason:
          status.kind === 'stale'
            ? 'Cotation périmée : surveillance en pause.'
            : 'Cotation indisponible : surveillance en pause.',
      });
      continue;
    }
    const conversion = findConversion(asset.currency, data.portfolio.currency, quotes, nowMs);
    if (!conversion) {
      paused.push({
        positionId: position.id,
        assetId: asset.id,
        reason: 'Taux de change indisponible : surveillance en pause.',
      });
      continue;
    }
    if (!conversion.executable) {
      paused.push({
        positionId: position.id,
        assetId: asset.id,
        reason: 'Taux de change trop ancien : surveillance en pause.',
      });
      continue;
    }

    const currentPrice = new Decimal(String(quote.price));
    if (currentPrice.lte(0)) {
      paused.push({ positionId: position.id, assetId: asset.id, reason: 'Cotation invalide : surveillance en pause.' });
      continue;
    }

    const sl = position.stopLoss ? D(position.stopLoss) : null;
    const tp = position.takeProfit ? D(position.takeProfit) : null;

    if (sl && currentPrice.lte(sl)) {
      triggers.push({
        positionId: position.id,
        assetId: asset.id,
        trigger: 'stop_loss',
        level: position.stopLoss as string,
        quantity: position.quantity,
        quote,
        conversionRate: conversion.rate,
      });
    } else if (tp && currentPrice.gte(tp)) {
      triggers.push({
        positionId: position.id,
        assetId: asset.id,
        trigger: 'take_profit',
        level: position.takeProfit as string,
        quantity: position.quantity,
        quote,
        conversionRate: conversion.rate,
      });
    }
  }

  return { triggers, paused };
}

/** Quantité maximale achetable pour un actif, frais et conversion inclus. */
export function maxBuyQuantityForAsset(
  cash: string,
  price: string,
  conversionRate: string,
  quantityDecimals: number,
): string {
  const priceDecimal = parseDecimalInput(price);
  const rateDecimal = parseDecimalInput(conversionRate);
  if (!priceDecimal || !rateDecimal || priceDecimal.lte(0) || rateDecimal.lte(0)) return '0';
  const qty = maxBuyQuantity(cash, priceDecimal, rateDecimal, quantityDecimals);
  return trimDecimal(qty);
}

/** Construit un snapshot de portefeuille à partir d'une valorisation complète. */
export function buildSnapshot(
  id: string,
  timestamp: string,
  totalValue: string,
  cash: string,
  positionsValue: string,
  note?: string,
): PortfolioSnapshot {
  return { id, timestamp, totalValue, cash, positionsValue, ...(note ? { note } : {}) };
}
