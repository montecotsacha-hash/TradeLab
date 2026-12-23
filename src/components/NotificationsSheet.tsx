import { useEffect } from 'react';
import { Bell, BellOff, ChevronRight, CloudOff, Info, TriangleAlert } from 'lucide-react';
import { navigate } from '../router';
import { useApp } from '../state/AppContext';
import { formatNotificationTime, useDerivedNotifications } from '../hooks/useNotifications';
import { EmptyState, Overlay, cx } from './ui';

export function NotificationsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { items } = useDerivedNotifications();
  const { actions } = useApp();

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      actions.updateSettings({ notificationsLastReadAt: new Date().toISOString() });
    }, 600);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Overlay open={open} onClose={onClose} variant="sheet" size="md" title="Notifications" description="Alertes du simulateur, état des données et synchronisation." headerIcon={Bell}>
      {items.length === 0 ? (
        <EmptyState compact icon={BellOff} title="Aucune notification" description="Les déclenchements de stop-loss ou take-profit, les alertes de données et les erreurs de synchronisation apparaîtront ici." />
      ) : (
        <ul className="notification-list">
          {items.map((item) => {
            const Icon = item.kind === 'sync' ? CloudOff : item.kind === 'alert' ? TriangleAlert : Info;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={cx('notification-item', !item.read && 'is-unread')}
                  onClick={() => {
                    if (item.route) {
                      onClose();
                      navigate(item.route);
                    }
                  }}
                  disabled={!item.route}
                >
                  <span className={cx('notification-item__icon', `notification-item__icon--${item.kind}`)} aria-hidden>
                    <Icon size={18} />
                  </span>
                  <span className="notification-item__body">
                    <span className="notification-item__title">
                      {item.title}
                      {!item.read ? <span className="notification-item__dot" aria-label="Non lue" /> : null}
                    </span>
                    <span className="notification-item__message">{item.message}</span>
                    <span className="notification-item__time">{formatNotificationTime(item.createdAt)}</span>
                  </span>
                  {item.route ? <ChevronRight size={18} className="notification-item__chevron" aria-hidden /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Overlay>
  );
}
