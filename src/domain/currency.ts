import { getQuoteStatus } from './quotes';
import { Decimal, trimDecimal } from './decimal';
import { FX_PAIRS } from '../data/assets';
import type { MarketQuote } from '../types';

export interface ConversionResult {
  rate: string;
  stale: boolean;
  executable: boolean;
  /** Identifiants des paires utilisées, dans l'ordre du chemin. */
  path: string[];
}

interface Edge {
  to: string;
  rate: Decimal;
  stale: boolean;
  executable: boolean;
  assetId: string;
}

/**
 * Trouve un taux de change entre deux devises à partir des paires Forex disponibles.
 * Priorité au chemin le plus court (paire directe, puis croisement via une autre devise).
 * Retourne null si aucune donnée ne permet la conversion : aucun taux n'est inventé.
 */
export function findConversion(
  from: string,
  to: string,
  quotes: Record<string, MarketQuote | undefined>,
  now: number,
): ConversionResult | null {
  if (from === to) return { rate: '1', stale: false, executable: true, path: [] };

  const graph = new Map<string, Edge[]>();
  const addEdge = (edge: Edge & { from: string }) => {
    const list = graph.get(edge.from) ?? [];
    list.push({ to: edge.to, rate: edge.rate, stale: edge.stale, executable: edge.executable, assetId: edge.assetId });
    graph.set(edge.from, list);
  };

  for (const pair of FX_PAIRS) {
    const quote = quotes[pair.assetId];
    if (!quote || !Number.isFinite(quote.price) || quote.price <= 0) continue;
    const status = getQuoteStatus(quote, now);
    if (status.kind === 'unavailable') continue;
    const price = new Decimal(String(quote.price));
    const stale = status.kind === 'stale';
    const executable = status.executable;
    addEdge({ from: pair.base, to: pair.quote, rate: price, stale, executable, assetId: pair.assetId });
    addEdge({
      from: pair.quote,
      to: pair.base,
      rate: new Decimal(1).div(price),
      stale,
      executable,
      assetId: pair.assetId,
    });
  }

  if (!graph.has(from)) return null;

  const queue: string[] = [from];
  const visited = new Set<string>([from]);
  const previous = new Map<string, { currency: string; edge: Edge }>();

  while (queue.length > 0) {
    const current = queue.shift() as string;
    if (current === to) break;
    for (const edge of graph.get(current) ?? []) {
      if (visited.has(edge.to)) continue;
      visited.add(edge.to);
      previous.set(edge.to, { currency: current, edge });
      queue.push(edge.to);
    }
  }

  if (!previous.has(to)) return null;

  const edges: Edge[] = [];
  let cursor = to;
  while (cursor !== from) {
    const step = previous.get(cursor);
    if (!step) return null;
    edges.unshift(step.edge);
    cursor = step.currency;
  }

  let rate = new Decimal(1);
  let stale = false;
  let executable = true;
  for (const edge of edges) {
    rate = rate.mul(edge.rate);
    stale = stale || edge.stale;
    executable = executable && edge.executable;
  }

  return {
    rate: trimDecimal(rate.toSignificantDigits(20)),
    stale,
    executable,
    path: edges.map((edge) => edge.assetId),
  };
}

/** Taux numérique arrondi, pratique pour les tests et l'affichage. */
export function conversionRateNumber(result: ConversionResult | null): number | null {
  if (!result) return null;
  const value = Number(result.rate);
  return Number.isFinite(value) ? value : null;
}

/**
 * Chemin statique de paires Forex à charger pour convertir une devise vers une autre.
 * Utilisé pour ne demander au fournisseur que les cotations réellement nécessaires.
 */
export function getRequiredFxPairIds(from: string, to: string): string[] {
  if (from === to) return [];
  const queue: string[] = [from];
  const visited = new Set<string>([from]);
  const previous = new Map<string, { currency: string; assetId: string }>();

  while (queue.length > 0) {
    const current = queue.shift() as string;
    if (current === to) break;
    for (const pair of FX_PAIRS) {
      const neighbours: { next: string }[] = [];
      if (pair.base === current) neighbours.push({ next: pair.quote });
      if (pair.quote === current) neighbours.push({ next: pair.base });
      for (const neighbour of neighbours) {
        if (visited.has(neighbour.next)) continue;
        visited.add(neighbour.next);
        previous.set(neighbour.next, { currency: current, assetId: pair.assetId });
        queue.push(neighbour.next);
      }
    }
  }

  if (!previous.has(to)) return [];
  const ids: string[] = [];
  let cursor = to;
  while (cursor !== from) {
    const step = previous.get(cursor);
    if (!step) return [];
    ids.unshift(step.assetId);
    cursor = step.currency;
  }
  return ids;
}
