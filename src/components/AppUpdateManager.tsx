import { useEffect, useState } from 'react';
import { Download, RefreshCw, X } from 'lucide-react';
import { applyAppUpdate } from '../services/appUpdate';
import { useAppUpdateState } from '../hooks/useNativeState';
import { useUI } from '../state/UIContext';

export function AppUpdateManager() {
  const update = useAppUpdateState();
  const { showToast } = useUI();
  const [dismissed, setDismissed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!update.available) setDismissed(false);
  }, [update.available]);

  if (!update.available || update.dismissed || dismissed || !update.info) return null;

  const handleUpdate = async () => {
    setBusy(true);
    try {
      const outcome = await applyAppUpdate();
      if (outcome === 'downloading') {
        showToast('Téléchargement de la mise à jour lancé. Installez-la quand elle est prête.', 'success');
      } else if (outcome === 'opened') {
        showToast('Page de téléchargement ouverte.', 'info');
      } else {
        showToast('Mise à jour indisponible pour le moment.', 'info');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="update-banner" role="status" aria-live="polite">
      <span className="update-banner__icon" aria-hidden>
        <RefreshCw size={18} />
      </span>
      <div className="update-banner__body">
        <strong>Nouvelle version TradeLab {update.info.version}</strong>
        <span>Mettez à jour sans quitter l’application.</span>
      </div>
      <div className="update-banner__actions">
        <button type="button" className="update-banner__btn" onClick={() => void handleUpdate()} disabled={busy}>
          <Download size={16} aria-hidden />
          {busy ? 'Téléchargement…' : 'Mettre à jour'}
        </button>
        <button type="button" className="update-banner__close" aria-label="Plus tard" onClick={() => setDismissed(true)}>
          <X size={16} aria-hidden />
        </button>
      </div>
    </div>
  );
}