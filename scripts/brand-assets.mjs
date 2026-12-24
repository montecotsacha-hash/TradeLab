// Helpers partagés pour décliner le logo TradeLab (icônes PWA, favicons, Android, écran de démarrage).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const LOGO_SOURCE = path.join(root, 'src', 'assets', 'logo.png');
export const BRAND_BLACK = '#000000';
export const SPLASH_SURFACE = '#FEF7FF';

let markCache = null;

/**
 * Symbole blanc seul (sans le mot TRADELAB), en alpha sur fond transparent.
 * Extrait automatiquement de la zone haute du logo maître.
 */
export async function getMark() {
  if (markCache) return markCache;
  const { data, info } = await sharp(LOGO_SOURCE).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const x0 = Math.round(W * 0.05);
  const x1 = Math.round(W * 0.95);
  const y0 = Math.round(H * 0.08);
  const y1 = Math.round(H * 0.72);

  let minX = x1;
  let maxX = x0;
  let minY = y1;
  let maxY = y0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * W + x) * 4;
      const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
      if (lum > 140 && data[i + 3] > 128) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const pad = 2;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(W - 1, maxX + pad);
  maxY = Math.min(H - 1, maxY + pad);
  const width = maxX - minX + 1;
  const height = maxY - minY + 1;
  const raw = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const si = ((y + minY) * W + (x + minX)) * 4;
      const di = (y * width + x) * 4;
      const lum = (data[si] + data[si + 1] + data[si + 2]) / 3;
      const alpha = Math.max(0, Math.min(1, (lum - 16) / 223)) * (data[si + 3] / 255);
      raw[di] = 255;
      raw[di + 1] = 255;
      raw[di + 2] = 255;
      raw[di + 3] = Math.round(alpha * 255);
    }
  }
  markCache = { raw, width, height };
  return markCache;
}

/** PNG du symbole blanc seul, à la largeur demandée, fond transparent. */
export async function markPng(width) {
  const mark = await getMark();
  const height = Math.max(1, Math.round((mark.height / mark.width) * width));
  return sharp(mark.raw, { raw: { width: mark.width, height: mark.height, channels: 4 } })
    .resize(width, height, { fit: 'fill' })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** Logo complet redimensionné (coins arrondis transparents par défaut). */
export async function logoPng(size, { flatten = false } = {}) {
  let pipeline = sharp(LOGO_SOURCE).resize(size, size, { fit: 'fill' });
  if (flatten) pipeline = pipeline.flatten({ background: BRAND_BLACK });
  return pipeline.png({ compressionLevel: 9 }).toBuffer();
}
