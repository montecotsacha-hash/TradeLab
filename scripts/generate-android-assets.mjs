// Génère les icônes de lancement Android et les écrans de démarrage TradeLab.
// Usage : node scripts/generate-android-assets.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const resDir = path.join(root, 'android', 'app', 'src', 'main', 'res');

const GRADIENT = `
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#586A82"/>
    <stop offset="100%" stop-color="#2E7379"/>
  </linearGradient>`;

function legacyIconSvg(size, shape) {
  const inset = size * 0.05;
  const inner = size - inset * 2;
  const bgShape =
    shape === 'round'
      ? `<circle cx="${size / 2}" cy="${size / 2}" r="${inner / 2}" fill="url(#bg)"/>`
      : `<rect x="${inset}" y="${inset}" width="${inner}" height="${inner}" rx="${inner * 0.24}" fill="url(#bg)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <defs>${GRADIENT}</defs>
    ${bgShape}
    <g transform="translate(${size * 0.2} ${size * 0.2}) scale(${(size * 0.6) / 64})">
      <path d="M14 42 L25 31 L33 37 L49 19" fill="none" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M40 19 H49 V28" fill="none" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="25" cy="31" r="2.8" fill="#FFFFFF"/>
      <circle cx="33" cy="37" r="2.8" fill="#FFFFFF"/>
    </g>
  </svg>`;
}

/** Avant-plan adaptatif : fond transparent, glyphe dans la zone sûre (centre ~61 %). */
function foregroundSvg(size) {
  const box = size * 0.52;
  const offset = (size - box) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <g transform="translate(${offset} ${offset}) scale(${box / 64})">
      <path d="M14 42 L25 31 L33 37 L49 19" fill="none" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M40 19 H49 V28" fill="none" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="25" cy="31" r="2.8" fill="#FFFFFF"/>
      <circle cx="33" cy="37" r="2.8" fill="#FFFFFF"/>
    </g>
  </svg>`;
}

function splashSvg(width, height) {
  const tile = Math.round(Math.min(width, height) * 0.26);
  const x = Math.round((width - tile) / 2);
  const y = Math.round((height - tile) / 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>${GRADIENT}</defs>
    <rect width="${width}" height="${height}" fill="#F4F6FB"/>
    <rect x="${x}" y="${y}" width="${tile}" height="${tile}" rx="${Math.round(tile * 0.3)}" fill="url(#bg)"/>
    <g transform="translate(${x + tile * 0.2} ${y + tile * 0.2}) scale(${(tile * 0.6) / 64})">
      <path d="M14 42 L25 31 L33 37 L49 19" fill="none" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M40 19 H49 V28" fill="none" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="25" cy="31" r="2.8" fill="#FFFFFF"/>
      <circle cx="33" cy="37" r="2.8" fill="#FFFFFF"/>
    </g>
  </svg>`;
}

const densities = [
  ['mdpi', 1],
  ['hdpi', 1.5],
  ['xhdpi', 2],
  ['xxhdpi', 3],
  ['xxxhdpi', 4],
];

const splashes = [
  ['drawable/splash.png', 480, 320],
  ['drawable-land-mdpi/splash.png', 480, 320],
  ['drawable-land-hdpi/splash.png', 800, 480],
  ['drawable-land-xhdpi/splash.png', 1280, 720],
  ['drawable-land-xxhdpi/splash.png', 1600, 960],
  ['drawable-land-xxxhdpi/splash.png', 1920, 1280],
  ['drawable-port-mdpi/splash.png', 320, 480],
  ['drawable-port-hdpi/splash.png', 480, 800],
  ['drawable-port-xhdpi/splash.png', 720, 1280],
  ['drawable-port-xxhdpi/splash.png', 960, 1600],
  ['drawable-port-xxxhdpi/splash.png', 1280, 1920],
];

async function writePng(relativePath, svg) {
  const target = path.join(resDir, relativePath);
  await mkdir(path.dirname(target), { recursive: true });
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(target);
}

for (const [density, factor] of densities) {
  const legacy = Math.round(48 * factor);
  const foreground = Math.round(108 * factor);
  await writePng(`mipmap-${density}/ic_launcher.png`, legacyIconSvg(legacy, 'square'));
  await writePng(`mipmap-${density}/ic_launcher_round.png`, legacyIconSvg(legacy, 'round'));
  await writePng(`mipmap-${density}/ic_launcher_foreground.png`, foregroundSvg(foreground));
}

for (const [relativePath, width, height] of splashes) {
  await writePng(relativePath, splashSvg(width, height));
}

await writeFile(
  path.join(resDir, 'values', 'ic_launcher_background.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#586A82</color>
</resources>
`,
);

console.log('✓ Icônes de lancement et écrans de démarrage Android générés.');
