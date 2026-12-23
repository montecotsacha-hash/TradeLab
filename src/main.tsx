import { createRoot } from 'react-dom/client';
import App from './App';
import { initNativeEnvironment } from './services/native';
import { initPwa } from './services/pwa';
import { initAppUpdate } from './services/appUpdate';
import { captureShareTarget } from './services/shareTarget';
import './styles/index.css';

// Partage Android (/share-target?…) : redirige vers TradeCoach avant le premier rendu.
captureShareTarget();
// À faire tôt : capter beforeinstallprompt avant le premier rendu et enregistrer le service worker.
initNativeEnvironment();
initPwa();
initAppUpdate();

const container = document.getElementById('root');
if (!container) throw new Error('Élément racine introuvable.');

createRoot(container).render(<App />);
