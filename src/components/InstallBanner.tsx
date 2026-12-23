import { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { dismissInstallBanner, getInstallInstructions, promptInstall, shouldOfferInstall } from '../services/native';
import { useNativeState } from '../hooks/useNativeState';
import { Button, IconButton, Overlay } from './ui';

/** Bandeau compact d'installation affiché sur l'accueil (Android, iOS, ordinateur compatible). */
export function InstallBanner() {
  const native = useNativeState();
  const [helpOpen, setHelpOpen] = useState(false);
  const isIos = native.platform === 'ios';

  const offered = shouldOfferInstall({
    platform: native.platform,
    standalone: native.standalone,
    canPrompt: native.canPromptInstall,
    dismissedAt: native.dismissedAt,
    now: Date.now(),
  });
  if (!offered) return null;

  const handleInstall = async () => {
    if (native.canPromptInstall) {
      const outcome = await promptInstall();
      if (outcome === 'unavailable') setHelpOpen(true);
      return;
    }
    setHelpOpen(true);
  };

  return (
    <>
      <section className="install-banner" aria-label="Installer TradeLab">
        <span className="install-banner__icon" aria-hidden>
          <Smartphone size={22} />
        </span>
        <div className="install-banner__body">
          <p className="install-banner__title">Installer TradeLab</p>
          <p className="install-banner__text">
            {isIos
              ? 'Ajoutez l’application à l’écran d’accueil pour l’ouvrir en plein écran, même hors ligne.'
              : 'Ouvrez l’application en plein écran depuis votre écran d’accueil, même hors ligne.'}
          </p>
        </div>
        <div className="install-banner__actions">
          <Button variant="filled" size="sm" icon={isIos ? Share : Download} onClick={() => void handleInstall()}>
            {native.canPromptInstall ? 'Installer' : 'Comment faire'}
          </Button>
          <IconButton label="Masquer le bandeau d’installation" icon={X} onClick={() => dismissInstallBanner()} />
        </div>
      </section>

      <Overlay
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Installer TradeLab"
        description="Ajouter l’application à votre appareil"
        headerIcon={Smartphone}
        size="sm"
        variant="sheet"
      >
        <div className="install-help">
          <ol>
            {isIos ? (
              <>
                <li>Touchez le bouton <strong>Partager</strong> en bas de l’écran.</li>
                <li>Choisissez <strong>Sur l’écran d’accueil</strong>.</li>
                <li>Touchez <strong>Ajouter</strong> : l’icône TradeLab apparaît sur votre écran d’accueil.</li>
              </>
            ) : native.platform === 'android' ? (
              <>
                <li>Ouvrez le menu <strong>⋮</strong> de Chrome.</li>
                <li>Touchez <strong>Installer l’application</strong> (ou <strong>Ajouter à l’écran d’accueil</strong>).</li>
                <li>Confirmez : TradeLab s’ouvre alors en plein écran, sans barre d’adresse.</li>
              </>
            ) : (
              <>
                <li>Dans Chrome ou Edge, cliquez sur l’icône d’installation dans la barre d’adresse.</li>
                <li>Ou ouvrez le menu <strong>⋮</strong> puis <strong>Installer TradeLab</strong>.</li>
                <li>Sur Firefox ou Safari pour ordinateur, l’installation directe n’est pas proposée : continuez simplement dans le navigateur.</li>
              </>
            )}
          </ol>
          <p className="field__hint">{getInstallInstructions(native.platform, false)}</p>
          <Button variant="filled" onClick={() => setHelpOpen(false)}>
            J’ai compris
          </Button>
        </div>
      </Overlay>
    </>
  );
}
