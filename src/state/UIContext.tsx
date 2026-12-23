import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { TransactionType } from '../types';

export type ToastTone = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  tone: ToastTone;
  message: string;
  leaving?: boolean;
}

export interface TicketRequest {
  assetId: string;
  side?: TransactionType;
  /** Si vrai, l'actif est imposé et non modifiable dans le ticket. */
  lockAsset?: boolean;
}

interface UIContextValue {
  toasts: Toast[];
  showToast: (message: string, tone?: ToastTone) => void;
  dismissToast: (id: string) => void;
  ticket: TicketRequest | null;
  openTicket: (request: TicketRequest) => void;
  closeTicket: () => void;
  online: boolean;
}

const UIContext = createContext<UIContextValue | null>(null);

let toastCounter = 0;

export function UIProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ticket, setTicket] = useState<TicketRequest | null>(null);
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    setToasts((previous) => previous.map((toast) => (toast.id === id ? { ...toast, leaving: true } : toast)));
    window.setTimeout(() => {
      setToasts((previous) => previous.filter((toast) => toast.id !== id));
    }, 180);
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastTone = 'info') => {
      toastCounter += 1;
      const id = `toast_${toastCounter}`;
      setToasts((previous) => [...previous.slice(-2), { id, tone, message }]);
      const timer = window.setTimeout(() => dismissToast(id), tone === 'error' ? 6500 : 4200);
      timersRef.current.set(id, timer);
    },
    [dismissToast],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const openTicket = useCallback((request: TicketRequest) => setTicket(request), []);
  const closeTicket = useCallback(() => setTicket(null), []);

  const value = useMemo<UIContextValue>(
    () => ({ toasts, showToast, dismissToast, ticket, openTicket, closeTicket, online }),
    [toasts, showToast, dismissToast, ticket, openTicket, closeTicket, online],
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI(): UIContextValue {
  const context = useContext(UIContext);
  if (!context) throw new Error('useUI doit être utilisé dans UIProvider.');
  return context;
}
