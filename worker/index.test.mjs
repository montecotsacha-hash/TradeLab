import { describe, expect, it } from 'vitest';
import worker from './index.mjs';

const REAL_FILES = {
  '/': ['<html>index</html>', 'text/html; charset=utf-8'],
  '/index.html': ['<html>index</html>', 'text/html; charset=utf-8'],
  '/sw.js': ['self.skipWaiting();', 'text/javascript'],
  '/manifest.webmanifest': ['{}', 'application/manifest+json'],
  '/offline.html': ['<html>offline</html>', 'text/html; charset=utf-8'],
  '/assets/app-abc.js': ['console.log(1)', 'text/javascript'],
  '/assets/app-abc.css': ['body{}', 'text/css'],
};

/** Simule la plateforme Sites : repli SPA (index.html, statut 200) pour tout chemin inconnu. */
function createEnv() {
  return {
    ASSETS: {
      fetch: async (request) => {
        const path = new URL(request.url).pathname;
        if (path === '/api/market/health') {
          throw new Error('ASSETS ne doit pas être appelé pour l’API');
        }
        const file = REAL_FILES[path];
        if (file) {
          return new Response(file[0], { status: 200, headers: { 'Content-Type': file[1] } });
        }
        return new Response('<!doctype html><html>index</html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      },
    },
  };
}

const req = (path, method = 'GET') => new Request(`https://tradelab.freebuff.site${path}`, { method });

describe('Worker Sites TradeLab', () => {
  it('renvoie un 404 non mis en cache pour un fichier /assets/ introuvable au lieu du HTML de repli', async () => {
    const res = await worker.fetch(req('/assets/ancien-chunk-xyz.js'), createEnv());
    expect(res.status).toBe(404);
    expect(res.headers.get('Content-Type')).toContain('text/plain');
    expect(res.headers.get('Cache-Control')).toContain('no-store');
    expect(res.headers.get('CDN-Cache-Control')).toBe('no-store');
    expect(res.headers.get('Cloudflare-CDN-Cache-Control')).toBe('no-store');

    const head = await worker.fetch(req('/assets/ancien-chunk-xyz.js', 'HEAD'), createEnv());
    expect(head.status).toBe(404);
    expect(head.headers.get('Cache-Control')).toContain('no-store');
  });

  it('met en cache immuable les vrais fichiers hashés de /assets/', async () => {
    const res = await worker.fetch(req('/assets/app-abc.js'), createEnv());
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('javascript');
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    expect(res.headers.get('CDN-Cache-Control')).toBeNull();
  });

  it('sert index.html, sw.js, le manifeste, la page hors ligne et les routes SPA sans cache', async () => {
    for (const path of ['/', '/index.html', '/sw.js', '/manifest.webmanifest', '/offline.html', '/route-inconnue']) {
      const res = await worker.fetch(req(path), createEnv());
      expect(res.status).toBe(200, path);
      expect(res.headers.get('Cache-Control')).toContain('no-store', path);
      expect(res.headers.get('Cloudflare-CDN-Cache-Control')).toBe('no-store', path);
    }
  });

  it('laisse le proxy de marché hors cache', async () => {
    const res = await worker.fetch(req('/api/market/health'), createEnv());
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
  });
});
