import type { AppData, Asset, MarketQuote, PortfolioSnapshot, Position, QuoteStatus } from '../types';
import { getAsset } from '../data/assets';
import { D, Decimal, moneyString, roundMoney } from './decimal';
import { findConversion, type ConversionResult } from './currency';
import { getQuoteStatus } from './quotes';
import { buildSnapshot } from './trading';

export interface PositionView {
  position: Position;
  asset: Asset | null;
  quote: MarketQuote | null;
  status: QuoteStatus;
  conversion: ConversionResult | null;
  canValue: boolean;
  currentPrice: string | null;
  marketValue: string | null;
  costBasis: string;
  unrealizedPnl: string | null;
  unrealizedPct: number | null;
  stale: boolean;
  warning: string | null;
  monitoringPaused: boolean;
  monitoringReason: string | null;
}

export interface PortfolioView {
  currency: string;
  initialCapital: string;
  cash: string;
  positionsValue: string;
  totalValue: string;
  investedCostBasis: string;
  realizedPnl: string;
  totalFeesPaid: string;
  unrealizedPnl: string | null;
  totalPnl: string | null;
  totalPnlPct: number | null;
  complete: boolean;
  hasStaleData: boolean;
  unavailablePositions: number;
  stalePositions: number;
  positions: PositionView[];
  allocations: { assetId: string; label: string; value: string; pct: number }[];
}

type ValuedData = Pick<AppData, 'portfolio' | 'positions' | 'transactions'>;

/**
 * Valorise le portefeuille avec les cotations disponibles.
 * Si une position ne peut pas être valorisée, le total est signalé comme partiel
 * et les gains latents / totaux ne sont pas affichés (aucun chiffre inventé).
 */
export function valuePortfolio(
  data: ValuedData,
  quotes: Record<string, MarketQuote | undefined>,
  nowMs: number,
): PortfolioView {
  const currency = data.portfolio.currency;
  const cash = D(data.portfolio.cash);
  const initialCapital = D(data.portfolio.initialCapital);

  const views: PositionView[] = data.positions.map((position) => {
    const asset = getAsset(position.assetId) ?? null;
    const quote = quotes[position.assetId] ?? null;
    const status = getQuoteStatus(quote, nowMs);
    const conversion =
      asset && quote && status.usable ? findConversion(asset.currency, currency, quotes, nowMs) : null;
    const costBasisDecimal = D(position.costBasis);
    const canValue = Boolean(
      asset && quote && status.usable && conversion && Number.isFinite(quote.price) && quote.price > 0,
    );

    let marketValue: Decimal | null = null;
    let unrealized: Decimal | null = null;
    let unrealizedPct: number | null = null;
    let warning: string | null = null;
    let stale = false;

    if (canValue && asset && quote && conversion) {
      marketValue = roundMoney(D(position.quantity).mul(String(quote.price)).mul(conversion.rate));
      unrealized = roundMoney(marketValue.minus(costBasisDecimal));
      unrealizedPct = costBasisDecimal.gt(0)
        ? Number(unrealized.div(costBasisDecimal).mul(100).toFixed(2))
        : null;
      const quoteStale = status.kind === 'stale';
      const fxStale = conversion.stale;
      stale = quoteStale || fxStale;
      if (quoteStale && fxStale) {
        warning = 'Cotation et taux de change périmés : valorisation indicative.';
      } else if (quoteStale) {
        warning = 'Cotation périmée : valorisation indicative.';
      } else if (fxStale) {
        warning = 'Taux de change périmé : valorisation indicative.';
      }
    } else if (!asset) {
      warning = 'Actif introuvable dans le catalogue.';
    } else if (!quote) {
      warning = 'Cotation indisponible : position non valorisée.';
    } else if (!status.usable) {
      warning = 'Cotation invalide : position non valorisée.';
    } else if (!conversion) {
      warning = `Taux de change ${asset.currency} → ${currency} indisponible : position non valorisée.`;
    } else {
      warning = 'Valorisation indisponible.';
    }

    const hasLevels = position.stopLoss !== null || position.takeProfit !== null;
    let monitoringPaused = false;
    let monitoringReason: string | null = null;
    if (hasLevels) {
      if (!quote || !status.executable) {
        monitoringPaused = true;
        monitoringReason =
          status.kind === 'stale'
            ? 'Surveillance en pause : cotation périmée.'
            : 'Surveillance en pause : cotation indisponible.';
      } else if (!conversion || !conversion.executable) {
        monitoringPaused = true;
        monitoringReason = 'Surveillance en pause : taux de change indisponible ou trop ancien.';
      }
    }

    return {
      position,
      asset,
      quote,
      status,
      conversion,
      canValue,
      currentPrice: quote ? String(quote.price) : null,
      marketValue: marketValue ? moneyString(marketValue) : null,
      costBasis: position.costBasis,
      unrealizedPnl: unrealized ? moneyString(unrealized) : null,
      unrealizedPct,
      stale,
      warning,
      monitoringPaused,
      monitoringReason,
    };
  });

  const valued = views.filter((view) => view.canValue && view.marketValue !== null);
  const positionsValue = valued.reduce((sum, view) => sum.plus(view.marketValue as string), new Decimal(0));
  const complete = valued.length === views.length;
  const investedCostBasis = data.positions.reduce((sum, position) => sum.plus(position.costBasis), new Decimal(0));
  const totalValue = roundMoney(cash.plus(positionsValue));

  const realizedPnl = data.transactions.reduce((sum, transaction) => sum.plus(transaction.realizedPnl), new Decimal(0));
  const totalFeesPaid = data.transactions.reduce((sum, transaction) => sum.plus(transaction.fee), new Decimal(0));

  let unrealizedPnl: Decimal | null = null;
  let totalPnl: Decimal | null = null;
  let totalPnlPct: number | null = null;
  if (complete) {
    unrealizedPnl = valued.reduce((sum, view) => sum.plus(view.unrealizedPnl ?? 0), new Decimal(0));
    totalPnl = roundMoney(totalValue.minus(initialCapital));
    totalPnlPct = initialCapital.gt(0) ? Number(totalPnl.div(initialCapital).mul(100).toFixed(2)) : null;
  }

  const positionsTotalForAlloc = positionsValue;
  const allocations = valued
    .map((view) => ({
      assetId: view.position.assetId,
      label: view.asset?.symbol ?? view.position.assetId,
      value: view.marketValue as string,
      pct:
        positionsTotalForAlloc.gt(0) && view.marketValue
          ? Number(D(view.marketValue).div(positionsTotalForAlloc).mul(100).toFixed(1))
          : 0,
    }))
    .sort((a, b) => D(b.value).comparedTo(D(a.value)));

  return {
    currency,
    initialCapital: moneyString(initialCapital),
    cash: moneyString(cash),
    positionsValue: moneyString(positionsValue),
    totalValue: moneyString(totalValue),
    investedCostBasis: moneyString(investedCostBasis),
    realizedPnl: moneyString(realizedPnl),
    totalFeesPaid: moneyString(totalFeesPaid),
    unrealizedPnl: unrealizedPnl === null ? null : moneyString(unrealizedPnl),
    totalPnl: totalPnl === null ? null : moneyString(totalPnl),
    totalPnlPct,
    complete,
    hasStaleData: valued.some((view) => view.stale),
    unavailablePositions: views.length - valued.length,
    stalePositions: valued.filter((view) => view.stale).length,
    positions: views,
    allocations,
  };
}

export function makePortfolioSnapshot(
  id: string,
  view: PortfolioView,
  timestamp: string,
  note?: string,
): PortfolioSnapshot {
  return buildSnapshot(id, timestamp, view.totalValue, view.cash, view.positionsValue, note);
}

/** Filtre les snapshots selon une période (bornes en millisecondes). */
export function filterSnapshots(
  snapshots: PortfolioSnapshot[],
  range: '24H' | '7D' | '30D' | '3M' | '1Y' | 'ALL',
  nowMs: number,
): PortfolioSnapshot[] {
  const spans: Record<Exclude<typeof range, 'ALL'>, number> = {
    '24H': 24 * 60 * 60 * 1000,
    '7D': 7 * 24 * 60 * 60 * 1000,
    '30D': 30 * 24 * 60 * 60 * 1000,
    '3M': 90 * 24 * 60 * 60 * 1000,
    '1Y': 365 * 24 * 60 * 60 * 1000,
  };
  const sorted = [...snapshots].sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
  if (range === 'ALL') return sorted;
  const cutoff = nowMs - spans[range];
  return sorted.filter((snapshot) => Date.parse(snapshot.timestamp) >= cutoff);
}
