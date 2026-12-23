import { CloudOff } from 'lucide-react';
import { useUI } from '../state/UIContext';

/** Bandeau global affiché sur toutes les pages quand l'appareil n'a plus de réseau. */
export function OfflineBar() {
  const { online } = useUI();
  if (online) return null;
  return (
    <div className="offline-bar" role="status" aria-live="polite">
      <CloudOff size={16} aria-hidden />
      <span>
        <strong>Hors ligne</strong> · les leçons, le simulateur et le journal restent disponibles. Les cours seront actualisés au retour du réseau.
      </span>
    </div>
  );
}
