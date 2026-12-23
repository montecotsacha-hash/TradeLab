// Génère les icônes PNG de la PWA TradeLab à partir d'un SVG vectoriel.
// Usage : npm run icons
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public', 'icons');

function logoSvg({ size, maskable = false, rounded = true }) {
  const pad = maskable ? size * 0.2 : size * 0.07;
  const inner = size - pad * 2;
  const radius = rounded ? inner * 0.3 : 0;
  const scale = inner / 64;
  const tx = pad;
  const ty = pad;
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#586A82"/>
      <stop offset="100%" stop-color="#2E7379"/>
    </linearGradient>
  </defs>
  ${maskable
    ? `<rect x="0" y="0" width="${size}" height="${size}" fill="url(#bg)"/>`
    : `<rect x="0" y="0" width="${size}" height="${size}" fill="none"/>`}
  <rect x="${tx}" y="${ty}" width="${inner}" height="${inner}" rx="${radius}" fill="url(#bg)"/>
  <g transform="translate(${tx} ${ty}) scale(${scale})">
    <path d="M14 42 L25 31 L33 37 L49 19" fill="none" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M40 19 H49 V28" fill="none" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="25" cy="31" r="2.8" fill="#FFFFFF"/>
    <circle cx="33" cy="37" r="2.8" fill="#FFFFFF"/>
  </g>
</svg>`;
}

async function render(filename, size, options = {}) {
  const svg = Buffer.from(logoSvg({ size, ...options }));
  const target = path.join(outDir, filename);
  await sharp(svg).png({ compressionLevel: 9 }).toFile(target);
  console.log(`✓ ${filename} (${size}×${size})`);
}

await mkdir(outDir, { recursive: true });
await render('icon-192.png', 192);
await render('icon-512.png', 512);
await render('icon-maskable-512.png', 512, { maskable: true, rounded: false });
await render('apple-touch-icon.png', 180, { rounded: false });
console.log(`Icônes générées dans ${outDir}`);
