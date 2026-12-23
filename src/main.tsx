import { createRoot } from 'react-dom/client';
import App from './App';
import { initNativeEnvironment } from './services/native';
import { initPwa } from './services/pwa';
import './styles/index.css';

// À faire tôt : capter beforeinstallprompt avant le premier rendu et enregistrer le service worker.
initNativeEnvironment();
initPwa();

const container = document.getElementById('root');
if (!container) throw new Error('Élément racine introuvable.');

createRoot(container).render(<App />);
