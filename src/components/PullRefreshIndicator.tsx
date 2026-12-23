import { RefreshCw } from 'lucide-react';
import { PULL_REFRESH_THRESHOLD, shouldTriggerPullRefresh } from '../services/gestures';
import { cx } from './ui';

/** Indicateur flottant affiché pendant le geste « tirer pour actualiser ». */
export function PullRefreshIndicator({ distance, refreshing }: { distance: number; refreshing: boolean }) {
  if (distance <= 0 && !refreshing) return null;
  const ready = refreshing || shouldTriggerPullRefresh(distance);
  const progress = Math.min(1, distance / PULL_REFRESH_THRESHOLD);
  const offsetY = Math.max(0, distance - 52);
  return (
    <div
      className={cx('pull-refresh', ready && 'is-ready', refreshing && 'is-refreshing')}
      style={{ transform: `translate3d(-50%, ${offsetY}px, 0)`, opacity: Math.min(1, distance / 28) }}
      role="status"
      aria-live="polite"
      aria-hidden={!refreshing}
    >
      <span className="pull-refresh__bubble" aria-hidden>
        <RefreshCw
          size={18}
          className={cx(refreshing && 'spin')}
          style={refreshing ? undefined : { transform: `rotate(${Math.round(progress * 180)}deg)` }}
        />
      </span>
      <span className="pull-refresh__label">
        {refreshing ? 'Actualisation…' : ready ? 'Relâchez pour actualiser' : 'Tirez pour actualiser'}
      </span>
    </div>
  );
}
