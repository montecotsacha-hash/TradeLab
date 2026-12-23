import { useEffect, useRef } from 'react';
import { ASSET_MAP } from '../data/assets';
import { useApp } from '../state/AppContext';
import { useUI } from '../state/UIContext';
import { useMarketData } from '../services/market/MarketDataContext';
import { evaluateRiskTriggers } from '../domain/trading';
import { formatPrice, formatQuantity, formatSignedMoney } from '../domain/format';

/**
 * Surveille les niveaux stop-loss et take-profit des positions à chaque nouvelle cotation.
 * - Une cotation indisponible ou périmée met la surveillance en pause (aucun prix inventé).
 * - En cas de gap, l'exécution simulée se fait au prix courant, pas au niveau théorique.
 */
export function RiskMonitor() {
  const { data, actions, hydrated } = useApp();
  const { ready, quotes, now } = useMarketData();
  const { showToast } = useUI();
  const processedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!hydrated || !ready) return;
    const evaluation = evaluateRiskTriggers(data, quotes, now);
    for (const trigger of evaluation.triggers) {
      const key = `${trigger.positionId}:${trigger.trigger}:${trigger.quote.quoteTime}`;
      if (processedRef.current.has(key)) continue;
      processedRef.current.add(key);
      const asset = ASSET_MAP[trigger.assetId];
      if (!asset) continue;

      const result = actions.applyTrade({
        assetId: trigger.assetId,
        side: 'sell',
        quantity: trigger.quantity,
        price: String(trigger.quote.price),
        quoteCurrency: asset.currency,
        conversionRate: trigger.conversionRate,
        quote: {
          source: trigger.quote.source,
          collectedAt: trigger.quote.collectedAt,
          quoteTime: trigger.quote.quoteTime,
          mode: trigger.quote.mode,
          isDemo: trigger.quote.isDemo,
        },
        reason: trigger.trigger,
      });

      if (result.ok) {
        const tx = result.execution.transaction;
        const label = trigger.trigger === 'stop_loss' ? 'Stop-loss déclenché' : 'Take-profit atteint';
        const reference =
          trigger.trigger === 'stop_loss' ? 'niveau théorique' : 'niveau théorique';
        showToast(
          `${label} : ${formatQuantity(tx.quantity)} ${asset.symbol} vendu${Number(tx.quantity) > 1 ? 's' : ''} à ${formatPrice(tx.price, tx.priceCurrency, asset.precision)} (${reference} ${formatPrice(trigger.level, asset.currency, asset.precision)}). Résultat réalisé : ${formatSignedMoney(tx.realizedPnl, tx.portfolioCurrency)}.`,
          'info',
        );
        // Le portefeuille a changé : les clés des positions restantes restent valides.
      } else {
        // Échec (ex. position déjà clôturée par une autre exécution) : on retire la clé pour réessayer au prochain cycle.
        processedRef.current.delete(key);
      }
    }
    // Limite la taille mémoire des clés traitées.
    if (processedRef.current.size > 200) {
      processedRef.current = new Set([...processedRef.current].slice(-100));
    }
  }, [data, quotes, now, ready, hydrated, actions, showToast]);

  return null;
}
