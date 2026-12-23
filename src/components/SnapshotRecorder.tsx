import { useEffect, useRef } from 'react';
import { useApp } from '../state/AppContext';
import { useMarketData } from '../services/market/MarketDataContext';
import { valuePortfolio } from '../domain/valuation';

const PERIODIC_INTERVAL_MS = 10 * 60 * 1000;
const OPENING_MIN_GAP_MS = 20 * 60 * 1000;

/**
 * Enregistre automatiquement la valeur du portefeuille :
 * - après chaque nouvelle opération (y compris une vente totale, portefeuille alors 100 % liquidités) ;
 * - à l'ouverture de l'application ;
 * - toutes les 10 minutes.
 * Aucun relevé n'est fait si la valorisation est incomplète, basée sur des données périmées
 * ou si une cotation manque pour une position ouverte.
 */
export function SnapshotRecorder() {
  const { data, actions, hydrated } = useApp();
  const { ready, quotes } = useMarketData();
  const dataRef = useRef(data);
  dataRef.current = data;
  const quotesRef = useRef(quotes);
  quotesRef.current = quotes;
  const txCountRef = useRef<number | null>(null);
  const recordingRef = useRef(false);

  const recordIfComplete = (note: string) => {
    const current = dataRef.current;
    if (recordingRef.current) return;
    // Un relevé est aussi enregistré après la vente totale d'une position (portefeuille 100 % liquidités).
    const view = valuePortfolio(current, quotesRef.current, Date.now());
    if (!view.complete || view.hasStaleData) return;
    recordingRef.current = true;
    actions.recordSnapshot(view.totalValue, view.cash, view.positionsValue, note);
    window.setTimeout(() => {
      recordingRef.current = false;
    }, 400);
  };

  // Relevé après chaque nouvelle opération.
  useEffect(() => {
    if (!hydrated || !ready) return;
    const count = data.transactions.length;
    if (txCountRef.current === null) {
      txCountRef.current = count;
      return;
    }
    const previous = txCountRef.current;
    txCountRef.current = count;
    if (count > previous) {
      recordIfComplete('Après opération');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.transactions.length, hydrated, ready]);

  // Relevé d'ouverture et relevés périodiques.
  useEffect(() => {
    if (!hydrated || !ready) return;
    const maybeRecord = (note: string, minGapMs: number) => {
      const current = dataRef.current;
      const last = current.snapshots[current.snapshots.length - 1];
      const lastTime = last ? Date.parse(last.timestamp) : 0;
      if (Number.isFinite(lastTime) && Date.now() - lastTime < minGapMs) return;
      recordIfComplete(note);
    };

    const openingTimer = window.setTimeout(() => maybeRecord('Relevé d’ouverture', OPENING_MIN_GAP_MS), 1200);
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      maybeRecord('Relevé automatique', PERIODIC_INTERVAL_MS - 60_000);
    }, PERIODIC_INTERVAL_MS);
    return () => {
      window.clearTimeout(openingTimer);
      window.clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, ready]);

  return null;
}
