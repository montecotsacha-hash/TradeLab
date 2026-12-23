import type { Transaction } from '../types';
import { D, Decimal, moneyString, roundMoney } from './decimal';

export interface JournalStats {
  totalTransactions: number;
  buyCount: number;
  closedTrades: number;
  winningTrades: number;
  losingTrades: number;
  breakEvenTrades: number;
  winRate: number | null;
  lossRate: number | null;
  averageWin: string | null;
  averageLoss: string | null;
  totalRealized: string;
  totalFees: string;
  averageGainLossRatio: number | null;
  bestTrade: string | null;
  worstTrade: string | null;
}

/**
 * Statistiques du journal.
 * Une « opération clôturée » correspond à une vente (totale ou partielle) qui réalise un résultat.
 * Le taux de réussite n'est jamais une garantie de rentabilité.
 */
export function computeJournalStats(transactions: Transaction[]): JournalStats {
  const buys = transactions.filter((transaction) => transaction.type === 'buy');
  const sells = transactions.filter((transaction) => transaction.type === 'sell');

  const wins = sells.filter((transaction) => D(transaction.realizedPnl).gt(0));
  const losses = sells.filter((transaction) => D(transaction.realizedPnl).lt(0));
  const breakEven = sells.filter((transaction) => D(transaction.realizedPnl).eq(0));

  const closed = sells.length;
  const winRate = closed > 0 ? Number(((wins.length / closed) * 100).toFixed(1)) : null;
  const lossRate = closed > 0 ? Number(((losses.length / closed) * 100).toFixed(1)) : null;

  const sumWins = wins.reduce((sum, transaction) => sum.plus(transaction.realizedPnl), new Decimal(0));
  const sumLosses = losses.reduce((sum, transaction) => sum.plus(transaction.realizedPnl), new Decimal(0));
  const averageWin = wins.length > 0 ? roundMoney(sumWins.div(wins.length)) : null;
  const averageLoss = losses.length > 0 ? roundMoney(sumLosses.div(losses.length)) : null;

  const averageGainLossRatio =
    averageWin !== null && averageLoss !== null && averageLoss.abs().gt(0)
      ? Number(averageWin.div(averageLoss.abs()).toFixed(2))
      : null;

  const totalRealized = sells.reduce((sum, transaction) => sum.plus(transaction.realizedPnl), new Decimal(0));
  const totalFees = transactions.reduce((sum, transaction) => sum.plus(transaction.fee), new Decimal(0));

  const realizedValues = sells.map((transaction) => D(transaction.realizedPnl));
  const best = realizedValues.length > 0 ? Decimal.max(...realizedValues) : null;
  const worst = realizedValues.length > 0 ? Decimal.min(...realizedValues) : null;

  return {
    totalTransactions: transactions.length,
    buyCount: buys.length,
    closedTrades: closed,
    winningTrades: wins.length,
    losingTrades: losses.length,
    breakEvenTrades: breakEven.length,
    winRate,
    lossRate,
    averageWin: averageWin === null ? null : moneyString(averageWin),
    averageLoss: averageLoss === null ? null : moneyString(averageLoss),
    totalRealized: moneyString(totalRealized),
    totalFees: moneyString(totalFees),
    averageGainLossRatio,
    bestTrade: best === null ? null : moneyString(best),
    worstTrade: worst === null ? null : moneyString(worst),
  };
}
