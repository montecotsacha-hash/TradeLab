// Génère les icônes PWA et favicons TradeLab à partir de src/assets/logo.png.
// Usage : npm run icons
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { BRAND_BLACK, logoPng, markPng, root } from './brand-assets.mjs';

const outDir = path.join(root, 'public', 'icons');
await mkdir(outDir, { recursive: true });

async function writeIcon(filename, buffer) {
  await writeFile(path.join(outDir, filename), buffer);
  console.log(`✓ ${filename}`);
}

// Icônes « any » : logo complet, coins arrondis transparents.
await writeIcon('icon-192.png', await logoPng(192));
await writeIcon('icon-512.png', await logoPng(512));

// Icône maskable : fond noir plein, symbole blanc centré dans la zone sûre.
const maskableMark = await markPng(Math.round(512 * 0.6));
const maskable = await sharp({
  create: { width: 512, height: 512, channels: 4, background: BRAND_BLACK },
})
  .composite([{ input: maskableMark, gravity: 'center' }])
  .png({ compressionLevel: 9 })
  .toBuffer();
await writeIcon('icon-maskable-512.png', maskable);

// Icône Apple : logo complet sur fond noir plein (iOS applique son propre masque).
await writeIcon('apple-touch-icon.png', await logoPng(180, { flatten: true }));

// Favicons : tuile noire arrondie avec le symbole seul, lisible aux petites tailles.
async function faviconTile(size) {
  const tile = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${(size * 0.225).toFixed(2)}" fill="${BRAND_BLACK}"/></svg>`,
  );
  const mark = await markPng(Math.round(size * 0.68));
  return sharp(tile)
    .composite([{ input: mark, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

const favicon32 = await faviconTile(32);
const favicon48 = await faviconTile(48);
await writeIcon('favicon-32.png', favicon32);
await writeIcon('favicon-48.png', favicon48);

// favicon.ico : conteneur ICO avec les tailles 32 et 48 (PNG intégrés).
function buildIco(entries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(entries.length, 4);
  const directory = Buffer.alloc(16 * entries.length);
  let offset = 6 + directory.length;
  entries.forEach(([size, png], index) => {
    const at = index * 16;
    directory.writeUInt8(size >= 256 ? 0 : size, at);
    directory.writeUInt8(size >= 256 ? 0 : size, at + 1);
    directory.writeUInt8(0, at + 2);
    directory.writeUInt8(0, at + 3);
    directory.writeUInt16LE(1, at + 4);
    directory.writeUInt16LE(32, at + 6);
    directory.writeUInt32LE(png.length, at + 8);
    directory.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([header, directory, ...entries.map(([, png]) => png)]);
}

await writeFile(
  path.join(root, 'public', 'favicon.ico'),
  buildIco([
    [32, favicon32],
    [48, favicon48],
  ]),
);
console.log('✓ favicon.ico');
console.log(`Icônes PWA et favicons générés dans ${outDir}`);
