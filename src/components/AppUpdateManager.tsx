import { useEffect, useState } from 'react';
import { Download, RefreshCw, X } from 'lucide-react';
import { applyAppUpdate } from '../services/appUpdate';
import { hasNativeBridge } from '../services/native';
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

  // Le bandeau de release concerne l'APK Android ; la PWA a son propre bandeau de mise à jour.
  if (!hasNativeBridge() || !update.available || update.dismissed || dismissed || !update.info) return null;

  const downloading = update.installStatus === 'downloading';
  const installing = update.installStatus === 'installing';
  const working = busy || downloading || installing;

  const bodyText =
    downloading
      ? 'Téléchargement de la mise à jour en cours…'
      : installing
        ? 'Installation de la mise à jour en cours…'
        : update.installStatus === 'permission_required'
          ? 'Autorisez l’installation depuis TradeLab, puis réessayez.'
          : update.installStatus === 'failed'
            ? (update.installMessage ?? 'Le téléchargement a échoué. Réessayez.')
            : 'Téléchargez et installez la mise à jour sans quitter l’application.';

  const buttonLabel = downloading ? 'Téléchargement…' : installing ? 'Installation…' : 'Mettre à jour';

  const handleUpdate = async () => {
    setBusy(true);
    try {
      const outcome = await applyAppUpdate();
      if (outcome === 'started') {
        showToast('Téléchargement de la mise à jour lancé.', 'success');
      } else if (outcome === 'permission_required') {
        showToast('Autorisez l’installation depuis TradeLab, puis réessayez.', 'info');
      } else if (outcome === 'opened') {
        showToast('Téléchargement ouvert dans le navigateur.', 'success');
        setDismissed(true);
      } else if (outcome === 'unavailable') {
        showToast('Mise à jour indisponible pour le moment.', 'info');
      } else {
        showToast('Téléchargement de la mise à jour impossible. Réessayez.', 'error');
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
        <span>{bodyText}</span>
      </div>
      <div className="update-banner__actions">
        <button type="button" className="update-banner__btn" onClick={() => void handleUpdate()} disabled={working}>
          <Download size={16} aria-hidden />
          {buttonLabel}
        </button>
        <button
          type="button"
          className="update-banner__close"
          aria-label="Plus tard"
          onClick={() => setDismissed(true)}
          disabled={working}
        >
          <X size={16} aria-hidden />
        </button>
      </div>
    </div>
  );
}
