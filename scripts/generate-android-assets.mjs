// Génère les icônes de lancement Android et les écrans de démarrage TradeLab
// à partir de src/assets/logo.png (logo noir et blanc, fond d'écran clair Material You).
// Usage : node scripts/generate-android-assets.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { BRAND_BLACK, logoPng, markPng, root, SPLASH_SURFACE } from './brand-assets.mjs';

const resDir = path.join(root, 'android', 'app', 'src', 'main', 'res');

/** Icône héritée carrée : logo complet avec coins arrondis transparents. */
async function legacyIcon(size) {
  return logoPng(size);
}

/** Icône héritée ronde : fond noir et symbole blanc centré. */
async function roundIcon(size) {
  const background = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="${BRAND_BLACK}"/></svg>`,
  );
  const mark = await markPng(Math.round(size * 0.58));
  return sharp(background).composite([{ input: mark, gravity: 'center' }]).png({ compressionLevel: 9 }).toBuffer();
}

/** Avant-plan adaptatif : symbole blanc seul dans la zone sûre, fond transparent. */
async function foregroundIcon(size) {
  const mark = await markPng(Math.round(size * 0.54));
  return sharp({
    create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: mark, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** Écran de démarrage : fond clair et logo centré. */
async function splashImage(width, height) {
  const tile = Math.round(Math.min(width, height) * 0.3);
  const background = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="${SPLASH_SURFACE}"/></svg>`,
  );
  const logo = await logoPng(tile);
  return sharp(background).composite([{ input: logo, gravity: 'center' }]).png({ compressionLevel: 9 }).toBuffer();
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

async function writePng(relativePath, buffer) {
  const target = path.join(resDir, relativePath);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, buffer);
}

for (const [density, factor] of densities) {
  const legacy = Math.round(48 * factor);
  const foreground = Math.round(108 * factor);
  await writePng(`mipmap-${density}/ic_launcher.png`, await legacyIcon(legacy));
  await writePng(`mipmap-${density}/ic_launcher_round.png`, await roundIcon(legacy));
  await writePng(`mipmap-${density}/ic_launcher_foreground.png`, await foregroundIcon(foreground));
}

for (const [relativePath, width, height] of splashes) {
  await writePng(relativePath, await splashImage(width, height));
}

await writeFile(
  path.join(resDir, 'values', 'ic_launcher_background.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">${BRAND_BLACK}</color>
</resources>
`,
);

console.log('✓ Icônes de lancement et écrans de démarrage Android générés depuis le nouveau logo.');
