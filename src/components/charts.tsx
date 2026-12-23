import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RefreshCw } from 'lucide-react';
import type { Asset, ChartRange, HistoryResult } from '../types';
import { useMarketData } from '../services/market/MarketDataContext';
import { formatDateMedium, formatDateShort, formatMoney, formatPercent, formatPrice, formatTime } from '../domain/format';
import { AnimatedNumber, Button, DataBadge, EmptyState, SegmentedButtons, Skeleton, cx } from './ui';

// ── Mini-graphique de tendance ──────────────────────────────────────────────

export function Sparkline({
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
  const reduced =
    typeof document !== 'undefined' && document.documentElement.dataset.motion === 'reduced';
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pad = 3;
  const points = values.map((value, index) => {
    const x = pad + (index / (values.length - 1)) * (width - pad * 2);
    const y = pad + (1 - (value - min) / span) * (height - pad * 2);
    return [x, y] as const;
  });
  const line = points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const area = `${line} L${points[points.length - 1][0].toFixed(1)} ${height} L${points[0][0].toFixed(1)} ${height} Z`;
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
      <motion.path
        d={area}
        fill={`url(#${gradientId})`}
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />
      <motion.path
        key={`spark-${values.length}-${values[values.length - 1]}`}
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduced ? false : { pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.85, ease: [0.2, 0, 0, 1] }}
      />
      <motion.circle
        cx={points[points.length - 1][0]}
        cy={points[points.length - 1][1]}
        r="2.5"
        fill="currentColor"
        initial={reduced ? false : { scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: reduced ? 0 : 0.55, type: 'spring', stiffness: 500, damping: 16 }}
      />
    </svg>
  );
}

// ── Graphique historique d'un actif ─────────────────────────────────────────

const RANGE_OPTIONS: { value: ChartRange; label: string }[] = [
  { value: '1D', label: '1 J' },
  { value: '1W', label: '1 S' },
  { value: '1M', label: '1 M' },
  { value: '1Y', label: '1 A' },
  { value: '5Y', label: '5 A' },
];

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

export function PriceChart({ asset }: { asset: Asset }) {
  const { getHistory, ensureQuotes } = useMarketData();
  const [range, setRange] = useState<ChartRange>('1M');
  const [history, setHistory] = useState<HistoryResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const requestRef = useRef(0);

  useEffect(() => {
    void ensureQuotes([asset.id]);
  }, [asset.id, ensureQuotes]);

  useEffect(() => {
    let cancelled = false;
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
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
  }, [asset.id, range, getHistory, reloadKey]);

  const data = useMemo(
    () =>
      (history?.points ?? []).map((point) => ({
        time: point.time,
        close: point.close,
      })),
    [history],
  );

  const first = data[0]?.close ?? null;
  const last = data[data.length - 1]?.close ?? null;
  const changePct = first && last ? ((last - first) / first) * 100 : null;
  const stroke = (changePct ?? 0) >= 0 ? 'var(--positive)' : 'var(--negative)';
  const reduced =
    typeof document !== 'undefined' && document.documentElement.dataset.motion === 'reduced';
  const chartKey = `${asset.id}-${range}-${history?.collectedAt ?? 'none'}`;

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
      ) : data.length < 2 ? (
        <EmptyState
          compact
          icon={RefreshCw}
          title="Historique indisponible"
          description="La source de données ne fournit pas assez de points pour cet intervalle."
        />
      ) : (
        <>
          <motion.div
            key={chartKey}
            className="price-chart__canvas"
            role="img"
            aria-label={`Graphique historique de ${asset.name} sur ${range}`}
            initial={reduced ? false : { opacity: 0, y: 10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.42, ease: [0.2, 0, 0, 1] }}
          >
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={data} margin={{ top: 10, right: 6, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={stroke} stopOpacity={0.26} />
                    <stop offset="100%" stopColor={stroke} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--md-outline-variant)" strokeDasharray="3 6" vertical={false} opacity={0.55} />
                <XAxis
                  dataKey="time"
                  type="number"
                  scale="time"
                  domain={['dataMin', 'dataMax']}
                  tickFormatter={(value) => axisLabel(Number(value), range)}
                  tick={{ fill: 'var(--md-on-surface-variant)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={42}
                />
                <YAxis
                  dataKey="close"
                  domain={['auto', 'auto']}
                  tickFormatter={(value) => formatPrice(Number(value), asset.currency, asset.precision)}
                  tick={{ fill: 'var(--md-on-surface-variant)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={76}
                  orientation="right"
                />
                <Tooltip
                  cursor={{ stroke: 'var(--md-outline)', strokeDasharray: '4 4' }}
                  contentStyle={{
                    background: 'var(--md-inverse-surface)',
                    color: 'var(--md-inverse-on-surface)',
                    border: 'none',
                    borderRadius: 14,
                    fontSize: 12,
                    padding: '8px 12px',
                    boxShadow: '0 8px 24px rgb(0 0 0 / 0.18)',
                  }}
                  labelStyle={{ color: 'var(--md-inverse-on-surface)', opacity: 0.75, marginBottom: 2 }}
                  labelFormatter={(_label, payload) => {
                    const time = payload?.[0]?.payload?.time;
                    return typeof time === 'number' ? tooltipDate(time, range) : '';
                  }}
                  formatter={(value) => [formatPrice(Number(value), asset.currency, asset.precision), 'Cours']}
                />
                <Area
                  type="monotone"
                  dataKey="close"
                  stroke={stroke}
                  strokeWidth={2.6}
                  fill="url(#priceFill)"
                  activeDot={{ r: 5, strokeWidth: 0 }}
                  dot={false}
                  isAnimationActive={!reduced}
                  animationDuration={850}
                  animationEasing="ease-out"
                />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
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
