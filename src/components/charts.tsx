import { memo, useEffect, useId, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { RefreshCw } from 'lucide-react';
import type { Asset, ChartRange, HistoryResult } from '../types';
import { useMarketActions, useMarketStatus } from '../services/market/MarketDataContext';
import { formatDateMedium, formatDateShort, formatPercent, formatPrice, formatTime } from '../domain/format';
import { Button, DataBadge, EmptyState, SegmentedButtons, Skeleton, cx } from './ui';

// ── Mini-graphique de tendance (SVG pur, sans animation JavaScript) ─────────

export const Sparkline = memo(function Sparkline({
  values,
  positive,
  width = 92,
  height = 34,
}: {
  values: number[];
  positive?: boolean;
  width?: number;
  height?: number;
}) {
  const gradientId = useId().replace(/:/g, '');
  if (!values || values.length < 2) {
    return <span className="sparkline sparkline--empty" style={{ width, height }} aria-hidden />;
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pad = 3;
  const step = (width - pad * 2) / (values.length - 1);
  let line = '';
  let firstX = pad;
  let lastX = pad;
  let lastY = height / 2;
  for (let i = 0; i < values.length; i += 1) {
    const x = pad + i * step;
    const y = pad + (1 - (values[i] - min) / span) * (height - pad * 2);
    line += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    if (i === 0) firstX = x;
    lastX = x;
    lastY = y;
  }
  const area = `${line}L${lastX.toFixed(1)} ${height}L${firstX.toFixed(1)} ${height}Z`;
  const tone = positive === undefined ? 'neutral' : positive ? 'positive' : 'negative';
  return (
    <svg
      className={cx('sparkline', `sparkline--${tone}`)}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Mini-graphique de tendance"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradientId})`} />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lastX} cy={lastY} r="2.5" fill="currentColor" />
    </svg>
  );
});

// ── Graphique historique d'un actif (SVG pur, léger et interactif) ──────────

const RANGE_OPTIONS: { value: ChartRange; label: string }[] = [
  { value: '1D', label: '1 J' },
  { value: '1W', label: '1 S' },
  { value: '1M', label: '1 M' },
  { value: '1Y', label: '1 A' },
  { value: '5Y', label: '5 A' },
];

const CHART_HEIGHT = 250;
const PAD_TOP = 14;
const PAD_BOTTOM = 26;
const PAD_LEFT = 4;
const Y_AXIS_WIDTH = 70;
const MAX_POINTS = 220;

function axisLabel(timeMs: number, range: ChartRange): string {
  const date = new Date(timeMs);
  if (range === '1D') return formatTime(date);
  if (range === '1W' || range === '1M') return formatDateShort(date);
  return new Intl.DateTimeFormat('fr-FR', { month: 'short', year: '2-digit' }).format(date);
}

function tooltipDate(timeMs: number, range: ChartRange): string {
  if (range === '1D') return `${formatDateMedium(timeMs)} · ${formatTime(timeMs)}`;
  return formatDateMedium(timeMs);
}

function downsample<T>(points: T[], maxPoints: number): T[] {
  if (points.length <= maxPoints) return points;
  const sampled: T[] = [];
  const step = (points.length - 1) / (maxPoints - 1);
  for (let i = 0; i < maxPoints; i += 1) sampled.push(points[Math.round(i * step)]);
  return sampled;
}

export function PriceChart({ asset }: { asset: Asset }) {
  const { getHistory, ensureQuotes } = useMarketActions();
  const { providerKind } = useMarketStatus();
  const [range, setRange] = useState<ChartRange>('1M');
  const [history, setHistory] = useState<HistoryResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  const requestRef = useRef(0);
  const canvasRef = useRef<HTMLDivElement>(null);
  const gradientId = `priceFill-${useId().replace(/:/g, '')}`;

  useEffect(() => {
    if (providerKind === 'live') void ensureQuotes([asset.id]);
  }, [asset.id, providerKind, ensureQuotes]);

  useEffect(() => {
    let cancelled = false;
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
    setHoverIndex(null);
    if (providerKind === 'resolving') {
      setLoading(true);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    getHistory(asset.id, range)
      .then((result) => {
        if (cancelled || requestRef.current !== requestId) return;
        if (result.ok) {
          setHistory(result.history);
          setLoading(false);
        } else {
          setHistory(null);
          setError(result.error);
          setLoading(false);
        }
      })
      .catch(() => {
        if (cancelled || requestRef.current !== requestId) return;
        setHistory(null);
        setError('Impossible de charger l’historique pour le moment.');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [asset.id, range, providerKind, getHistory, reloadKey]);

  const allPoints = history?.points ?? [];
  const data = useMemo(() => downsample(allPoints, MAX_POINTS), [allPoints]);
  const hasChart = !loading && !error && data.length >= 2;

  // Mesure de la largeur disponible (une seule fois par montage puis au redimensionnement).
  useEffect(() => {
    const element = canvasRef.current;
    if (!element) return;
    const measure = () => {
      const next = Math.max(240, Math.round(element.clientWidth));
      setWidth((previous) => (Math.abs(previous - next) > 1 ? next : previous));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [hasChart]);

  const first = allPoints[0]?.close ?? null;
  const last = allPoints[allPoints.length - 1]?.close ?? null;
  const changePct = first && last ? ((last - first) / first) * 100 : null;
  const stroke = (changePct ?? 0) >= 0 ? 'var(--positive)' : 'var(--negative)';

  const geometry = useMemo(() => {
    if (data.length < 2) return null;
    const w = width || 560;
    const plotLeft = PAD_LEFT;
    const plotRight = Math.max(plotLeft + 40, w - Y_AXIS_WIDTH);
    const plotTop = PAD_TOP;
    const plotBottom = CHART_HEIGHT - PAD_BOTTOM;
    const plotWidth = plotRight - plotLeft;
    const plotHeight = plotBottom - plotTop;
    let min = Infinity;
    let max = -Infinity;
    for (const point of data) {
      if (point.close < min) min = point.close;
      if (point.close > max) max = point.close;
    }
    const rawSpan = max - min || Math.abs(max) * 0.01 || 1;
    const yMin = min - rawSpan * 0.08;
    const yMax = max + rawSpan * 0.08;
    const ySpan = yMax - yMin;
    const n = data.length;
    const xFor = (index: number) => plotLeft + (index / (n - 1)) * plotWidth;
    const yFor = (value: number) => plotTop + (1 - (value - yMin) / ySpan) * plotHeight;
    let line = '';
    const coords: { x: number; y: number }[] = [];
    for (let i = 0; i < n; i += 1) {
      const x = xFor(i);
      const y = yFor(data[i].close);
      coords.push({ x, y });
      line += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    const area = `${line}L${coords[n - 1].x.toFixed(1)} ${plotBottom}L${coords[0].x.toFixed(1)} ${plotBottom}Z`;
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
      const value = yMax - ratio * ySpan;
      return { y: plotTop + ratio * plotHeight, value };
    });
    const tickCount = w < 420 ? 4 : 5;
    const xTicks = Array.from({ length: tickCount }, (_, i) => {
      const index = Math.round((i / (tickCount - 1)) * (n - 1));
      const anchor: 'start' | 'middle' | 'end' = i === 0 ? 'start' : i === tickCount - 1 ? 'end' : 'middle';
      return { x: xFor(index), label: axisLabel(data[index].time, range), index, anchor };
    });
    return { w, plotLeft, plotRight, plotTop, plotBottom, coords, line, area, yTicks, xTicks };
  }, [data, width, range]);

  const handlePointer = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!geometry) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (bounds.width <= 0) return;
    const svgX = ((event.clientX - bounds.left) / bounds.width) * geometry.w;
    const ratio = (svgX - geometry.plotLeft) / (geometry.plotRight - geometry.plotLeft);
    const index = Math.min(data.length - 1, Math.max(0, Math.round(ratio * (data.length - 1))));
    setHoverIndex((previous) => (previous === index ? previous : index));
  };

  const hover = hoverIndex !== null && geometry ? { index: hoverIndex, ...geometry.coords[hoverIndex] } : null;
  const hoverPoint = hoverIndex !== null ? data[hoverIndex] : null;
  const tooltipOnLeft = hover && geometry ? hover.x > geometry.plotLeft + (geometry.plotRight - geometry.plotLeft) * 0.58 : false;

  return (
    <div className="price-chart">
      <div className="price-chart__toolbar">
        <div className="price-chart__meta">
          {history ? (
            <DataBadge
              kind={history.mode === 'realtime' ? 'realtime' : 'delayed'}
              label={history.mode === 'realtime' ? 'Temps réel' : 'Différé'}
              compact
            />
          ) : null}
          {changePct !== null ? (
            <span className={cx('price-chart__variation num', changePct >= 0 ? 'tone-positive' : 'tone-negative')}>
              {formatPercent(changePct, { signed: true })} sur la période
            </span>
          ) : null}
        </div>
        <SegmentedButtons options={RANGE_OPTIONS} value={range} onChange={setRange} label="Intervalle du graphique" size="sm" />
      </div>

      {loading ? (
        <div className="price-chart__skeleton" aria-label="Chargement du graphique">
          <Skeleton height={240} radius={20} />
        </div>
      ) : error ? (
        <CalloutInline error={error} onRetry={() => setReloadKey((key) => key + 1)} />
      ) : !geometry ? (
        <EmptyState
          compact
          icon={RefreshCw}
          title="Historique indisponible"
          description="La source de données ne fournit pas assez de points pour cet intervalle."
        />
      ) : (
        <>
          <div
            ref={canvasRef}
            className="price-chart__canvas"
            role="img"
            aria-label={`Graphique historique de ${asset.name} sur ${range} : ${first !== null && last !== null ? `${formatPrice(first, asset.currency, asset.precision)} à ${formatPrice(last, asset.currency, asset.precision)}` : ''}`}
          >
            <svg
              className="price-chart__svg"
              width="100%"
              height={CHART_HEIGHT}
              viewBox={`0 0 ${geometry.w} ${CHART_HEIGHT}`}
              preserveAspectRatio="none"
              onPointerDown={handlePointer}
              onPointerMove={handlePointer}
              onPointerLeave={() => setHoverIndex(null)}
              onPointerCancel={() => setHoverIndex(null)}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={stroke} stopOpacity="0.26" />
                  <stop offset="100%" stopColor={stroke} stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {geometry.yTicks.map((tick) => (
                <g key={tick.y}>
                  <line
                    x1={geometry.plotLeft}
                    x2={geometry.plotRight}
                    y1={tick.y}
                    y2={tick.y}
                    stroke="var(--md-outline-variant)"
                    strokeDasharray="3 6"
                    strokeOpacity="0.55"
                  />
                  <text
                    x={geometry.plotRight + 8}
                    y={tick.y + 3.5}
                    className="price-chart__tick price-chart__tick--y"
                    textAnchor="start"
                  >
                    {formatPrice(tick.value, asset.currency, asset.precision)}
                  </text>
                </g>
              ))}

              <path d={geometry.area} fill={`url(#${gradientId})`} />
              <path
                d={geometry.line}
                fill="none"
                stroke={stroke}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />

              {geometry.xTicks.map((tick, index) => (
                <text
                  key={`${tick.index}-${index}`}
                  x={tick.x}
                  y={CHART_HEIGHT - 6}
                  className="price-chart__tick"
                  textAnchor={tick.anchor}
                >
                  {tick.label}
                </text>
              ))}

              {hover ? (
                <g pointerEvents="none">
                  <line
                    x1={hover.x}
                    x2={hover.x}
                    y1={geometry.plotTop}
                    y2={geometry.plotBottom}
                    stroke="var(--md-outline)"
                    strokeDasharray="4 4"
                    vectorEffect="non-scaling-stroke"
                  />
                  <circle cx={hover.x} cy={hover.y} r="5" fill={stroke} stroke="var(--md-surface-container-low)" strokeWidth="2" />
                </g>
              ) : null}
            </svg>

            {hover && hoverPoint ? (
              <div
                className="price-chart__tooltip num"
                style={{
                  left: hover.x,
                  top: 10,
                  transform: tooltipOnLeft ? 'translateX(calc(-100% - 10px))' : 'translateX(10px)',
                }}
              >
                <span>{tooltipDate(hoverPoint.time, range)}</span>
                <strong>{formatPrice(hoverPoint.close, asset.currency, asset.precision)}</strong>
              </div>
            ) : null}
          </div>
          {history ? (
            <p className="price-chart__source">
              Source : {history.source} · Données de marché · collecté le {formatDateMedium(history.collectedAt)} à{' '}
              {formatTime(history.collectedAt)}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}

function CalloutInline({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className="inline-error" role="alert">
      <p>{error}</p>
      <Button variant="tonal" size="sm" icon={RefreshCw} onClick={onRetry}>
        Réessayer
      </Button>
    </div>
  );
}
