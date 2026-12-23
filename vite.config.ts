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
        registerType: 'autoUpdate',
        injectRegister: null,
        includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png', 'offline.html'],
        manifest: {
          name: 'TradeLab — Apprendre le trading en simulant',
          short_name: 'TradeLab',
          description:
            'Apprenez le trading, entraînez-vous avec un portefeuille virtuel et suivez votre progression. Aucune transaction réelle.',
          lang: 'fr',
          dir: 'ltr',
          id: './',
          start_url: './',
          scope: './',
          display: 'standalone',
          display_override: ['standalone', 'minimal-ui'],
          launch_handler: { client_mode: 'navigate-existing' },
          orientation: 'any',
          background_color: '#F7F9FF',
          theme_color: '#6750A4',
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
              name: 'Nouvelle opération simulée',
              short_name: 'Simulateur',
              description: 'Ouvrir le simulateur de trading virtuel',
              url: './#/simulator',
              icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Academy',
              short_name: 'Academy',
              description: 'Reprendre les leçons de trading',
              url: './#/academy',
              icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Journal de trading',
              short_name: 'Journal',
              description: 'Consulter le journal des opérations simulées',
              url: './#/journal',
              icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Marchés',
              short_name: 'Marchés',
              description: 'Suivre les marchés et les cotations',
              url: './#/markets',
              icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,ico,json,webmanifest,txt}'],
          navigateFallback: 'index.html',
          navigateFallbackDenylist: [/\/api\//],
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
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
      chunkSizeWarningLimit: 1800,
      sourcemap: false,
    },
  };
});
