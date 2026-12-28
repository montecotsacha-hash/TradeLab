#!/usr/bin/env node
/**
 * Écrit sur la sortie standard les notes de release d'une version :
 * la section correspondante de CHANGELOG.md, suivie du lien vers l'APK.
 *
 * Usage : node .github/scripts/release-notes.mjs <version> [nom-de-l-apk]
 */
import { readFileSync } from 'node:fs';

const version = process.argv[2];
const repo = process.env.GITHUB_REPOSITORY || 'montecotsacha-hash/TradeLab';
if (!version) {
  console.error('Usage : node .github/scripts/release-notes.mjs <version>');
  process.exit(1);
}

const changelogUrl = new URL('../../CHANGELOG.md', import.meta.url);
const lines = readFileSync(changelogUrl, 'utf8').split(/\r?\n/);
const start = lines.findIndex((line) => line.startsWith(`## ${version} `) || line === `## ${version}`);
let body = '';
if (start !== -1) {
  const rest = lines.slice(start + 1);
  const next = rest.findIndex((line) => line.startsWith('## '));
  body = (next === -1 ? rest : rest.slice(0, next)).join('\n').trim();
}
// Le journal écrit « 🔧 **Modifié** » ; sur GitHub, « **🔧 Modifié** » est plus lisible.
body = body.replace(/^(✅|🔧|🗑️)\s+\*\*(.+)\*\*$/gm, '**$1 $2**');
if (!body) {
  console.error(`Avertissement : pas de section CHANGELOG pour ${version}, notes génériques.`);
  body = `**🔧 Modifié**\n- Version ${version}.`;
}

const apk = process.argv[3] || `TradeLab-${version}-debug.apk`;
const url = `https://github.com/${repo}/releases/download/v${version}/${apk}`;
process.stdout.write(`${body}\n\n📦 **APK debug** : [${apk}](${url}).\n`);
