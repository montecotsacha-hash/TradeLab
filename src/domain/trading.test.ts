import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import type { AppData, MarketQuote, Transaction } from '../types';
import { ASSET_MAP } from '../data/assets';
import { getDemoQuotes } from '../services/market/demoProvider';
import { createDefaultData } from '../state/defaults';
import { findConversion, getRequiredFxPairIds, type ConversionResult } from './currency';
import { applyTradeCommand, evaluateRiskTriggers, quoteMetaFromQuote, updatePositionLevels, type TradeCommand, type TradeExecutionContext } from './trading';
import { valuePortfolio, filterSnapshots } from './valuation';
import { computeJournalStats } from './stats';
import { buildBackupFile, buildJournalCsv, validateBackupData, validateBackupFile } from '../services/exportImport';

const NOW = Date.parse('2026-06-15T12:00:00.000Z');
const NOW_ISO = new Date(NOW).toISOString();

function makeData(currency = 'EUR', capital = '10000'): AppData {
  const base = createDefaultData(NOW_ISO);
  return {
    ...base,
    settings: {
      ...base.settings,
      currency,
      onboardingCompleted: true,
      disclaimerAcknowledgedAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    portfolio: {
      id: 'current',
      initialCapital: capital,
      cash: capital,
      currency,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    snapshots: [
      { id: 'snap0', timestamp: NOW_ISO, totalValue: capital, cash: capital, positionsValue: '0.00', note: 'Capital initial' },
    ],
  };
}

let ctxCounter = 0;
function ctx(nowMs = NOW): TradeExecutionContext {
  ctxCounter += 1;
  const iso = new Date(nowMs).toISOString();
  return {
    nowIso: iso,
    nowMs,
    txId: `tx_${ctxCounter}`,
    journalId: `journal_${ctxCounter}`,
    positionId: `pos_${ctxCounter}`,
  };
}

function makeCommand(
  input: Pick<TradeCommand, 'assetId' | 'side' | 'quantity' | 'price'> & Partial<TradeCommand>,
): TradeCommand {
  const asset = ASSET_MAP[input.assetId];
  return {
    quoteCurrency: asset.currency,
    conversionRate: '1',
    quote: {
      source: 'Test',
      collectedAt: NOW_ISO,
      quoteTime: NOW_ISO,
      mode: 'delayed',
      isDemo: false,
    },
    ...input,
  };
}

function execute(data: AppData, command: TradeCommand, nowMs = NOW) {
  const iso = new Date(nowMs).toISOString();
  const adjusted: TradeCommand = {
    ...command,
    quote: {
      ...command.quote,
      collectedAt: command.quote.collectedAt === NOW_ISO ? iso : command.quote.collectedAt,
      quoteTime: command.quote.quoteTime === NOW_ISO ? iso : command.quote.quoteTime,
    },
  };
  const result = applyTradeCommand(data, adjusted, ctx(nowMs));
  if (!result.ok) throw new Error(`Transaction refusée : ${result.error.message}`);
  return result;
}

function quote(assetId: string, price: number, overrides: Partial<MarketQuote> = {}): MarketQuote {
  const asset = ASSET_MAP[assetId];
  return {
    assetId,
    price,
    currency: asset.currency,
    symbol: asset.symbol,
    source: 'Test',
    collectedAt: NOW_ISO,
    quoteTime: NOW_ISO,
    mode: 'delayed',
    isDemo: false,
    ...overrides,
  };
}

describe('Simulateur — validation des opérations', () => {
  it('bloque les actifs non simulables (Forex, indices, matières premières)', () => {
    const data = makeData('USD');
    const result = applyTradeCommand(data, makeCommand({ assetId: 'eur-usd', side: 'buy', quantity: '1000', price: '1.085' }), ctx());
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('ASSET_NOT_SIMULATABLE');
  });

  it('bloque les quantités nulles, négatives ou trop précises', () => {
    const data = makeData('USD');
    for (const quantity of ['0', '-1', 'abc', '']) {
      const result = applyTradeCommand(data, makeCommand({ assetId: 'aapl', side: 'buy', quantity, price: '100' }), ctx());
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error.code).toBe('INVALID_QUANTITY');
    }
    const tooPrecise = applyTradeCommand(
      data,
      makeCommand({ assetId: 'aapl', side: 'buy', quantity: '0.12345', price: '100' }),
      ctx(),
    );
    expect(tooPrecise.ok).toBe(false);
    if (!tooPrecise.ok) expect(tooPrecise.error.code).toBe('INVALID_QUANTITY');
  });

  it('bloque un achat qui dépasse le solde disponible, frais inclus', () => {
    const data = makeData('USD', '100');
    // 0,999 AAPL à 100 $ = 99,90 $ + 0,10 $ de frais = 100,00 $ (autorisé)
    const allowed = applyTradeCommand(data, makeCommand({ assetId: 'aapl', side: 'buy', quantity: '0.999', price: '100' }), ctx());
    expect(allowed.ok).toBe(true);
    // 1 AAPL à 100,01 $ dépasse
    const refused = applyTradeCommand(data, makeCommand({ assetId: 'aapl', side: 'buy', quantity: '1', price: '100.01' }), ctx());
    expect(refused.ok).toBe(false);
    if (!refused.ok) {
      expect(refused.error.code).toBe('INSUFFICIENT_FUNDS');
      expect(refused.error.message).toContain('Solde insuffisant');
    }
  });

  it('bloque une vente sans position et une vente supérieure à la quantité détenue', () => {
    const data = makeData('USD');
    const noPosition = applyTradeCommand(data, makeCommand({ assetId: 'aapl', side: 'sell', quantity: '1', price: '100' }), ctx());
    expect(noPosition.ok).toBe(false);
    if (!noPosition.ok) expect(noPosition.error.code).toBe('NO_POSITION');

    const bought = execute(data, makeCommand({ assetId: 'aapl', side: 'buy', quantity: '2', price: '100' })).data;
    const oversell = applyTradeCommand(bought, makeCommand({ assetId: 'aapl', side: 'sell', quantity: '2.0001', price: '100' }), ctx());
    expect(oversell.ok).toBe(false);
    if (!oversell.ok) {
      expect(oversell.error.code).toBe('INSUFFICIENT_QUANTITY');
      expect(oversell.error.message).toContain('Quantité insuffisante');
    }
  });

  it('bloque les cotations périmées et les taux de change invalides', () => {
    const data = makeData('EUR');
    const staleTime = new Date(NOW - 31 * 60 * 1000).toISOString();
    const stale = applyTradeCommand(
      data,
      makeCommand({
        assetId: 'btc',
        side: 'buy',
        quantity: '0.1',
        price: '50000',
        conversionRate: '0.9',
        quote: { source: 'Test', collectedAt: staleTime, quoteTime: staleTime, mode: 'delayed', isDemo: false },
      }),
      ctx(),
    );
    expect(stale.ok).toBe(false);
    if (!stale.ok) expect(stale.error.code).toBe('QUOTE_STALE');

    const badRate = applyTradeCommand(
      data,
      makeCommand({ assetId: 'btc', side: 'buy', quantity: '0.1', price: '50000', conversionRate: '0' }),
      ctx(),
    );
    expect(badRate.ok).toBe(false);
    if (!badRate.ok) expect(badRate.error.code).toBe('INVALID_CONVERSION');
  });

  it('accepte une cotation différée collectée récemment même si son heure de marché est ancienne (marché fermé)', () => {
    const data = makeData('USD');
    const closedMarketTime = new Date(NOW - 12 * 60 * 60 * 1000).toISOString();
    const closedMarketQuote = quote('aapl', 100, {
      quoteTime: closedMarketTime,
      collectedAt: NOW_ISO,
      freshnessBasis: 'collected',
    });
    const meta = quoteMetaFromQuote(closedMarketQuote);
    const result = applyTradeCommand(
      data,
      { ...makeCommand({ assetId: 'aapl', side: 'buy', quantity: '1', price: '100' }), quote: meta },
      ctx(),
    );
    expect(result.ok).toBe(true);
  });
});

describe('Simulateur — calculs décimaux exacts', () => {
  it('achat avec conversion de devise et frais : solde, coût de revient et latent exacts', () => {
    const data = makeData('EUR');
    const result = execute(
      data,
      makeCommand({ assetId: 'btc', side: 'buy', quantity: '0.1', price: '50000', conversionRate: '0.9' }),
    );
    const { execution } = result;
    expect(execution.preview.amountPortfolio).toBe('4500.00');
    expect(execution.preview.fee).toBe('4.50');
    expect(execution.preview.netCashFlow).toBe('-4504.50');
    expect(execution.preview.cashAfter).toBe('5495.50');
    expect(execution.preview.newAvgEntry).toBe('50000');
    expect(execution.preview.estimatedUnrealizedPnl).toBe('-4.50');
    expect(execution.preview.estimatedUnrealizedPct).toBe(-0.1);
    expect(result.data.portfolio.cash).toBe('5495.50');
    expect(result.data.positions[0].costBasis).toBe('4504.50');
    expect(result.data.positions[0].avgEntryPrice).toBe('50000');
    expect(execution.transaction.fee).toBe('4.50');
    expect(execution.transaction.type).toBe('buy');
    expect(result.data.journal[0].transactionId).toBe(execution.transaction.id);
  });

  it('prix moyen pondéré sur des achats successifs', () => {
    let data = makeData('USD');
    data = execute(data, makeCommand({ assetId: 'aapl', side: 'buy', quantity: '1', price: '100' })).data;
    const second = execute(data, makeCommand({ assetId: 'aapl', side: 'buy', quantity: '3', price: '120' }));
    data = second.data;
    // (1 × 100 + 3 × 120) / 4 = 115
    expect(second.execution.preview.newAvgEntry).toBe('115');
    expect(data.positions).toHaveLength(1);
    expect(data.positions[0].quantity).toBe('4');
    expect(data.positions[0].avgEntryPrice).toBe('115');
    // Frais : 0,10 + 0,36 = 0,46 ; coût total : 100,10 + 360,36 = 460,46
    expect(data.positions[0].entryFees).toBe('0.46');
    expect(data.positions[0].costBasis).toBe('460.46');
    expect(data.portfolio.cash).toBe('9539.54');
  });

  it('vente partielle : résultat réalisé, coût restant et solde cohérents', () => {
    let data = makeData('USD');
    data = execute(data, makeCommand({ assetId: 'aapl', side: 'buy', quantity: '2', price: '100' })).data;
    expect(data.portfolio.cash).toBe('9799.80'); // 10000 - 200,20

    const sell = execute(data, makeCommand({ assetId: 'aapl', side: 'sell', quantity: '1', price: '120' }), NOW + 3 * 86_400_000);
    data = sell.data;
    // 120,00 - 0,12 = 119,88 ; coût alloué = 100,10 ; réalisé = 19,78
    expect(sell.execution.preview.realizedPnl).toBe('19.78');
    expect(data.portfolio.cash).toBe('9919.68');
    expect(data.positions).toHaveLength(1);
    expect(data.positions[0].quantity).toBe('1');
    expect(data.positions[0].costBasis).toBe('100.10');
    expect(data.positions[0].avgEntryPrice).toBe('100');
    expect(sell.execution.transaction.entryPrice).toBe('100');
    expect(sell.execution.transaction.exitPrice).toBe('120');
    expect(sell.execution.transaction.realizedPnl).toBe('19.78');
    expect(sell.execution.transaction.holdingDurationMs).toBe(3 * 86_400_000);
    // Valorisation latente au prix de vente : 120 - 100,10 = 19,90
    expect(sell.execution.preview.estimatedUnrealizedPnl).toBe('19.90');
  });

  it('vente totale : position clôturée et résultat réalisé égal à la variation du portefeuille', () => {
    let data = makeData('EUR');
    data = execute(data, makeCommand({ assetId: 'btc', side: 'buy', quantity: '0.1', price: '50000', conversionRate: '0.9' })).data;
    const sell = execute(
      data,
      makeCommand({ assetId: 'btc', side: 'sell', quantity: '0.1', price: '55000', conversionRate: '0.92' }),
    );
    data = sell.data;
    // Montant : 0,1 × 55000 × 0,92 = 5060,00 ; frais 5,06 ; net 5054,94 ; coût 4504,50 ; réalisé 550,44
    expect(sell.execution.transaction.amountPortfolio).toBe('5060.00');
    expect(sell.execution.transaction.fee).toBe('5.06');
    expect(sell.execution.transaction.realizedPnl).toBe('550.44');
    expect(data.positions).toHaveLength(0);
    expect(data.portfolio.cash).toBe('10550.44');
    const pnl = new Decimal(data.portfolio.cash).minus(data.portfolio.initialCapital).toFixed(2);
    expect(pnl).toBe('550.44');
  });

  it('refuse un stop-loss ou un take-profit incohérent avec le prix d’achat', () => {
    const data = makeData('USD');
    const badSl = applyTradeCommand(
      data,
      makeCommand({ assetId: 'aapl', side: 'buy', quantity: '1', price: '100', stopLoss: '100' }),
      ctx(),
    );
    expect(badSl.ok).toBe(false);
    if (!badSl.ok) expect(badSl.error.code).toBe('INVALID_STOP_LOSS');

    const badTp = applyTradeCommand(
      data,
      makeCommand({ assetId: 'aapl', side: 'buy', quantity: '1', price: '100', takeProfit: '99' }),
      ctx(),
    );
    expect(badTp.ok).toBe(false);
    if (!badTp.ok) expect(badTp.error.code).toBe('INVALID_TAKE_PROFIT');

    const good = applyTradeCommand(
      data,
      makeCommand({ assetId: 'aapl', side: 'buy', quantity: '1', price: '100', stopLoss: '90', takeProfit: '120' }),
      ctx(),
    );
    expect(good.ok).toBe(true);
    if (good.ok) {
      expect(good.data.positions[0].stopLoss).toBe('90');
      expect(good.data.positions[0].takeProfit).toBe('120');
    }
  });
});

describe('Devises et valorisation', () => {
  const fxQuotes = {
    'eur-usd': quote('eur-usd', 1.1),
    'gbp-usd': quote('gbp-usd', 1.25),
    'usd-jpy': quote('usd-jpy', 150),
    'usd-chf': quote('usd-chf', 0.9),
  };

  it('convertit via la paire directe, l’inverse et un croisement', () => {
    const usdToEur = findConversion('USD', 'EUR', fxQuotes, NOW);
    expect(usdToEur?.path).toEqual(['eur-usd']);
    expect(Number(usdToEur?.rate)).toBeCloseTo(1 / 1.1, 8);

    const eurToUsd = findConversion('EUR', 'USD', fxQuotes, NOW);
    expect(eurToUsd?.path).toEqual(['eur-usd']);
    expect(Number(eurToUsd?.rate)).toBeCloseTo(1.1, 8);

    const jpyToGbp = findConversion('JPY', 'GBP', fxQuotes, NOW);
    expect(jpyToGbp?.path).toEqual(['usd-jpy', 'gbp-usd']);
    expect(Number(jpyToGbp?.rate)).toBeCloseTo(1 / (150 * 1.25), 8);

    expect(findConversion('EUR', 'EUR', fxQuotes, NOW)?.rate).toBe('1');
    expect(findConversion('EUR', 'AUD', fxQuotes, NOW)).toBeNull();
  });

  it('signale un taux périmé et ne l’utilise pas pour exécuter', () => {
    const staleTime = new Date(NOW - 40 * 60 * 1000).toISOString();
    const staleQuotes = { ...fxQuotes, 'eur-usd': quote('eur-usd', 1.1, { quoteTime: staleTime }) };
    const conversion = findConversion('USD', 'EUR', staleQuotes, NOW);
    expect(conversion).not.toBeNull();
    expect(conversion?.stale).toBe(true);
    expect(conversion?.executable).toBe(false);
  });

  it('retourne les paires Forex nécessaires à une conversion', () => {
    expect(getRequiredFxPairIds('USD', 'EUR')).toEqual(['eur-usd']);
    expect(getRequiredFxPairIds('JPY', 'GBP')).toEqual(['usd-jpy', 'gbp-usd']);
    expect(getRequiredFxPairIds('EUR', 'EUR')).toEqual([]);
  });

  it('valorise un portefeuille complet avec cotations de démonstration', () => {
    let data = makeData('EUR');
    const quotes = getDemoQuotes(NOW);
    const eurUsd = quotes['eur-usd'].price;
    data = execute(
      data,
      makeCommand({
        assetId: 'btc',
        side: 'buy',
        quantity: '0.05',
        price: String(quotes.btc.price),
        conversionRate: String(1 / eurUsd),
        quote: {
          source: quotes.btc.source,
          collectedAt: NOW_ISO,
          quoteTime: NOW_ISO,
          mode: 'simulated',
          isDemo: true,
        },
      }),
    ).data;

    const view = valuePortfolio(data, quotes, NOW);
    expect(view.complete).toBe(true);
    expect(view.unavailablePositions).toBe(0);
    expect(view.positions[0].canValue).toBe(true);
    expect(view.positions[0].stale).toBe(false);
    expect(view.totalPnl).not.toBeNull();
    const expectedTotal = new Decimal(data.portfolio.cash).plus(view.positionsValue).toFixed(2);
    expect(view.totalValue).toBe(expectedTotal);
    expect(view.positions[0].marketValue).toBe(view.positionsValue);
  });

  it('signale une valorisation partielle quand une cotation manque (aucun chiffre inventé)', () => {
    let data = makeData('USD');
    data = execute(data, makeCommand({ assetId: 'aapl', side: 'buy', quantity: '1', price: '100' })).data;
    const empty = valuePortfolio(data, {}, NOW);
    expect(empty.complete).toBe(false);
    expect(empty.unavailablePositions).toBe(1);
    expect(empty.totalPnl).toBeNull();
    expect(empty.unrealizedPnl).toBeNull();
    expect(empty.positions[0].marketValue).toBeNull();
    expect(empty.positions[0].warning).toContain('Cotation indisponible');

    const withQuote = valuePortfolio(data, { aapl: quote('aapl', 110) }, NOW);
    expect(withQuote.complete).toBe(true);
    expect(withQuote.positions[0].marketValue).toBe('110.00');
    expect(withQuote.positions[0].unrealizedPnl).toBe('9.90'); // 110 - 100,10
    expect(withQuote.totalPnl).toBe('9.90');
  });

  it('filtre l’historique du portefeuille par période', () => {
    const snapshots = [
      { id: '1', timestamp: new Date(NOW - 400 * 86_400_000).toISOString(), totalValue: '10000.00', cash: '10000.00', positionsValue: '0.00' },
      { id: '2', timestamp: new Date(NOW - 10 * 86_400_000).toISOString(), totalValue: '10100.00', cash: '10100.00', positionsValue: '0.00' },
      { id: '3', timestamp: NOW_ISO, totalValue: '10200.00', cash: '10200.00', positionsValue: '0.00' },
    ];
    expect(filterSnapshots(snapshots, '7D', NOW).map((s) => s.id)).toEqual(['3']);
    expect(filterSnapshots(snapshots, '30D', NOW).map((s) => s.id)).toEqual(['2', '3']);
    expect(filterSnapshots(snapshots, 'ALL', NOW).map((s) => s.id)).toEqual(['1', '2', '3']);
  });
});

describe('Stop-loss, take-profit et surveillance', () => {
  function openPositionWithLevels(data: AppData) {
    return execute(
      data,
      makeCommand({ assetId: 'aapl', side: 'buy', quantity: '2', price: '100', stopLoss: '90', takeProfit: '120' }),
    ).data;
  }

  it('déclenche le stop-loss puis le take-profit au prix courant', () => {
    const data = openPositionWithLevels(makeData('USD'));
    const stop = evaluateRiskTriggers(data, { aapl: quote('aapl', 89.5) }, NOW);
    expect(stop.triggers).toHaveLength(1);
    expect(stop.triggers[0].trigger).toBe('stop_loss');
    expect(stop.triggers[0].quantity).toBe('2');
    expect(stop.paused).toHaveLength(0);

    const take = evaluateRiskTriggers(data, { aapl: quote('aapl', 121) }, NOW);
    expect(take.triggers).toHaveLength(1);
    expect(take.triggers[0].trigger).toBe('take_profit');

    const none = evaluateRiskTriggers(data, { aapl: quote('aapl', 105) }, NOW);
    expect(none.triggers).toHaveLength(0);
    expect(none.paused).toHaveLength(0);
  });

  it('met la surveillance en pause si la cotation est périmée ou absente', () => {
    const data = openPositionWithLevels(makeData('USD'));
    const staleTime = new Date(NOW - 45 * 60 * 1000).toISOString();
    const stale = evaluateRiskTriggers(data, { aapl: quote('aapl', 80, { quoteTime: staleTime }) }, NOW);
    expect(stale.triggers).toHaveLength(0);
    expect(stale.paused).toHaveLength(1);
    expect(stale.paused[0].reason).toContain('périmée');

    const missing = evaluateRiskTriggers(data, {}, NOW);
    expect(missing.triggers).toHaveLength(0);
    expect(missing.paused).toHaveLength(1);
    expect(missing.paused[0].reason).toContain('indisponible');
  });

  it('exécute une sortie automatique au prix courant (gap) et conserve la traçabilité', () => {
    let data = openPositionWithLevels(makeData('USD'));
    const trigger = evaluateRiskTriggers(data, { aapl: quote('aapl', 85) }, NOW).triggers[0];
    const result = execute(
      data,
      makeCommand({
        assetId: 'aapl',
        side: 'sell',
        quantity: trigger.quantity,
        price: '85',
        reason: 'stop_loss',
        journal: { reasoning: 'Sortie automatique simulée : stop-loss atteint.', learned: 'Le prix a franchi le niveau à la baisse.' },
      }),
      NOW + 60_000,
    );
    data = result.data;
    expect(data.positions).toHaveLength(0);
    expect(result.execution.transaction.reason).toBe('stop_loss');
    // Achat : 200,20 ; vente : 170,00 - 0,17 = 169,83 ; réalisé = -30,37
    expect(result.execution.transaction.realizedPnl).toBe('-30.37');
    expect(data.portfolio.cash).toBe('9969.63');
    expect(result.execution.journalEntry.reasoning).toContain('stop-loss');
  });

  it('permet de modifier les niveaux avec un prix de référence valide', () => {
    const data = openPositionWithLevels(makeData('USD'));
    const positionId = data.positions[0].id;
    const invalid = updatePositionLevels(data, positionId, { stopLoss: '110', takeProfit: '130' }, '105', NOW_ISO);
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) expect(invalid.error.code).toBe('INVALID_STOP_LOSS');

    const ok = updatePositionLevels(data, positionId, { stopLoss: '95', takeProfit: '130' }, '105', NOW_ISO);
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.position.stopLoss).toBe('95');
      expect(ok.position.takeProfit).toBe('130');
    }

    const withoutPrice = updatePositionLevels(data, positionId, { stopLoss: '95', takeProfit: null }, null, NOW_ISO);
    expect(withoutPrice.ok).toBe(false);
    if (!withoutPrice.ok) expect(withoutPrice.error.code).toBe('LEVELS_UNAVAILABLE');

    const cleared = updatePositionLevels(data, positionId, { stopLoss: null, takeProfit: null }, null, NOW_ISO);
    expect(cleared.ok).toBe(true);
  });
});

describe('Journal — statistiques', () => {
  function tx(type: 'buy' | 'sell', realizedPnl: string, fee: string): Transaction {
    const base = makeData('USD');
    return {
      id: `tx_${Math.random()}`,
      assetId: 'aapl',
      type,
      quantity: '1',
      price: '100',
      priceCurrency: 'USD',
      amountQuote: '100',
      conversionRate: '1',
      amountPortfolio: '100.00',
      fee,
      netCashFlow: type === 'buy' ? '-100.10' : '99.90',
      realizedPnl,
      portfolioCurrency: 'USD',
      date: NOW_ISO,
      positionId: 'pos_1',
      entryPrice: type === 'sell' ? '100' : null,
      exitPrice: type === 'sell' ? '110' : null,
      holdingDurationMs: type === 'sell' ? 1000 : null,
      reason: 'manual',
      quantityBefore: '0',
      quantityAfter: '1',
      quoteSource: 'Test',
      quoteMode: 'delayed',
      quoteTime: NOW_ISO,
      quoteIsDemo: false,
      ...(base ? {} : {}),
    };
  }

  it('calcule taux de réussite, gains/pertes moyens, résultat et frais', () => {
    const stats = computeJournalStats([
      tx('buy', '0.00', '0.10'),
      tx('buy', '0.00', '0.10'),
      tx('sell', '30.00', '0.15'),
      tx('sell', '-10.00', '0.12'),
      tx('sell', '20.00', '0.13'),
      tx('sell', '0.00', '0.10'),
    ]);
    expect(stats.closedTrades).toBe(4);
    expect(stats.winningTrades).toBe(2);
    expect(stats.losingTrades).toBe(1);
    expect(stats.breakEvenTrades).toBe(1);
    expect(stats.winRate).toBe(50);
    expect(stats.lossRate).toBe(25);
    expect(stats.averageWin).toBe('25.00');
    expect(stats.averageLoss).toBe('-10.00');
    expect(stats.averageGainLossRatio).toBe(2.5);
    expect(stats.totalRealized).toBe('40.00');
    expect(stats.totalFees).toBe('0.70');
  });

  it('retourne des indicateurs nuls sans opération clôturée', () => {
    const stats = computeJournalStats([tx('buy', '0.00', '0.10')]);
    expect(stats.closedTrades).toBe(0);
    expect(stats.winRate).toBeNull();
    expect(stats.averageWin).toBeNull();
    expect(stats.averageGainLossRatio).toBeNull();
    expect(stats.totalFees).toBe('0.10');
  });
});

describe('Sauvegarde JSON et export CSV', () => {
  it('exporte puis réimporte une sauvegarde complète', () => {
    let data = makeData('USD');
    data = execute(
      data,
      makeCommand({
        assetId: 'aapl',
        side: 'buy',
        quantity: '1.5',
        price: '100',
        stopLoss: '90',
        takeProfit: '120',
        journal: { reasoning: 'Test', confidence: 4 },
      }),
    ).data;
    data = {
      ...data,
      favorites: ['aapl', 'btc'],
      lessonProgress: {
        'lesson-1': { id: 'lesson-1', lessonId: 'lesson-1', completed: true, progress: 100, score: 100, attempts: 1, completedAt: NOW_ISO, updatedAt: NOW_ISO },
      },
    };
    const file = buildBackupFile(data);
    const parsed: unknown = JSON.parse(JSON.stringify(file));
    const result = validateBackupFile(parsed);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.backup.data.portfolio).toEqual(data.portfolio);
      expect(result.backup.data.positions).toEqual(data.positions);
      expect(result.backup.data.transactions).toEqual(data.transactions);
      expect(result.backup.data.journal).toEqual(data.journal);
      expect(result.backup.data.favorites).toEqual(['aapl', 'btc']);
      expect(result.backup.data.lessonProgress['lesson-1'].score).toBe(100);
    }
  });

  it('rejette une sauvegarde corrompue ou d’une autre application', () => {
    expect(validateBackupFile({ app: 'Autre', schemaVersion: 1 }).ok).toBe(false);
    expect(validateBackupFile({ app: 'TradeLab', schemaVersion: 2, data: {} }).ok).toBe(false);
    const data = makeData('EUR');
    const broken = JSON.parse(JSON.stringify({ ...data, portfolio: { ...data.portfolio, cash: '-10.00' } })) as unknown;
    const result = validateBackupData(broken);
    expect(result.ok).toBe(false);
  });

  it('génère un CSV de journal avec en-têtes, séparateur point-virgule et notes', () => {
    let data = makeData('USD');
    data = execute(
      data,
      makeCommand({ assetId: 'aapl', side: 'buy', quantity: '1', price: '100', journal: { reasoning: 'Achat; test "citation"' } }),
    ).data;
    const csv = buildJournalCsv(data.transactions, data.journal);
    expect(csv.startsWith('\uFEFFDate;Actif;Symbole;Type;')).toBe(true);
    expect(csv).toContain('Apple;AAPL;Achat');
    expect(csv).toContain('"Achat; test ""citation"""');
    expect(csv.split('\r\n').length).toBeGreaterThanOrEqual(3);
  });
});

// Type utilitaire pour satisfaire les vérifications de conversion.
export type _ConversionResult = ConversionResult;
