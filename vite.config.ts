import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * Branche le proxy de marché sur le serveur de développement Vite.
 * Les clés restent côté serveur : seules les variables VITE_* sont exposées au client.
 */
function marketDevApi(env: Record<string, string>): Plugin {
  return {
    name: 'tradelab-market-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/market', (req, res) => {
        import('./server/market-api.mjs')
          .then(({ createMarketApiHandler }) => {
            const handler = createMarketApiHandler({ ...process.env, ...env });
            return handler(req, res);
          })
          .catch(() => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: 'proxy_unavailable', message: 'Proxy de marché indisponible.' }));
          });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const base = env.VITE_BASE?.trim() || '/';

  return {
    base,
    plugins: [
      react(),
      marketDevApi(env),
      VitePWA({
        // Mode « prompt » : une nouvelle version reste en attente et n'est appliquée
        // qu'après validation (bandeau « Redémarrer »), ce qui évite les rechargements
        // hasardeux et les faux bandeaux de mise à jour.
        registerType: 'prompt',
        injectRegister: null,
        // Ces fichiers sont déjà couverts par workbox.globPatterns : ne pas les ajouter deux fois.
        includeAssets: [],
        manifest: {
          name: 'TradeLab — Apprendre les marchés',
          short_name: 'TradeLab',
          description:
            'Découvrez les marchés, suivez vos actifs favoris et progressez avec des leçons et un coach pédagogique. Aucune transaction réelle.',
          lang: 'fr',
          dir: 'ltr',
          id: './',
          start_url: './',
          scope: './',
          display: 'standalone',
          display_override: ['standalone', 'minimal-ui'],
          launch_handler: { client_mode: 'navigate-existing' },
          orientation: 'any',
          background_color: '#FEF7FF',
          theme_color: '#FEF7FF',
          categories: ['education', 'finance'],
          share_target: {
            action: './share-target',
            method: 'GET',
            enctype: 'application/x-www-form-urlencoded',
            params: { title: 'title', text: 'text', url: 'url' },
          },
          icons: [
            { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
          shortcuts: [
            {
              name: 'Accueil',
              short_name: 'Accueil',
              description: 'Ouvrir l’accueil de TradeLab',
              url: './#/home',
              icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Academy',
              short_name: 'Academy',
              description: 'Reprendre les leçons et TradeCoach',
              url: './#/academy',
              icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Marchés',
              short_name: 'Marchés',
              description: 'Suivre les marchés et les cotations',
              url: './#/markets',
              icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Journal',
              short_name: 'Journal',
              description: 'Voir ses chiffres clés et ses dernières activités',
              url: './#/journal',
              icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,ico,json,webmanifest,txt,woff2}'],
          // VitePWA ajoute déjà le manifeste et les icônes PWA déclarés : on les retire
          // du glob pour éviter de les précacher deux fois.
          globIgnores: ['manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'],
          navigateFallback: 'index.html',
          navigateFallbackDenylist: [/\/api\//],
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: false,
        },
        devOptions: { enabled: false },
      }),
    ],
    server: {
      port: 5173,
      strictPort: false,
    },
    preview: {
      port: 4173,
    },
    build: {
      target: 'es2022',
      chunkSizeWarningLimit: 1200,
      sourcemap: false,
      rollupOptions: {
        output: {
          // Regroupe les icônes et le moteur d'animation dans des fichiers partagés :
          // moins de petites requêtes en cascade lors de l'ouverture d'un écran.
          manualChunks(id) {
            if (id.includes('node_modules/lucide-react')) return 'icons';
            return undefined;
          },
        },
      },
    },
  };
});
