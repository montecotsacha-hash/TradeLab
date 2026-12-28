// Serveur de production optionnel : sert la PWA compilée (dist/) et le proxy de marché.
// Utilisation : npm run build && npm start

import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMarketApiHandler } from './market-api.mjs';

try {
  // Charge .env s'il existe (Node >= 20.12).
  process.loadEnvFile?.('.env');
} catch {
  // Fichier .env facultatif.
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '127.0.0.1';
const marketHandler = createMarketApiHandler(process.env);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
};

async function serveStatic(pathname, res, method) {
  let relative = decodeURIComponent(pathname);
  if (relative === '/' || relative === '') relative = '/index.html';
  const resolved = path.resolve(DIST_DIR, `.${relative}`);
  if (!resolved.startsWith(DIST_DIR)) {
    res.statusCode = 403;
    res.end('Accès refusé');
    return;
  }

  let filePath = resolved;
  let info = null;
  try {
    info = await stat(filePath);
    if (info.isDirectory()) {
      filePath = path.join(filePath, 'index.html');
      info = await stat(filePath);
    }
  } catch {
    // Repli SPA (HashRouter) : toute route inconnue retourne index.html.
    filePath = path.join(DIST_DIR, 'index.html');
    try {
      info = await stat(filePath);
    } catch {
      res.statusCode = 503;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end("TradeLab n'est pas encore compilé. Lancez « npm run build » puis « npm start ».");
      return;
    }
  }

  const ext = path.extname(filePath).toLowerCase();
  const isHtml = ext === '.html';
  const isEntryFile =
    isHtml ||
    filePath.endsWith('sw.js') ||
    filePath.endsWith('manifest.webmanifest') ||
    filePath.endsWith('offline.html');
  const isHashedAsset = relative.startsWith('/assets/');
  const headers = {
    'Content-Type': MIME[ext] ?? 'application/octet-stream',
    'Cache-Control': isEntryFile
      ? 'no-cache'
      : isHashedAsset
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=3600',
  };
  res.writeHead(200, headers);
  if (method === 'HEAD') {
    res.end();
    return;
  }
  const content = await readFile(filePath);
  res.end(content);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (url.pathname === '/api/market' || url.pathname.startsWith('/api/market/')) {
      req.url = url.pathname.slice('/api/market'.length) + url.search || '/';
      await marketHandler(req, res);
      return;
    }
    await serveStatic(url.pathname, res, req.method ?? 'GET');
  } catch {
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    }
    res.end('Erreur interne du serveur.');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`TradeLab est servi sur http://${HOST}:${PORT}`);
  console.log('Proxy de marché : /api/market (clé Twelve Data lue uniquement côté serveur).');
});
