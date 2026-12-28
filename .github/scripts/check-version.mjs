#!/usr/bin/env node
/**
 * Lit la version dans package.json, src/state/defaults.ts et android/app/build.gradle,
 * vérifie que les trois concordent, puis écrit VERSION et VERSION_CODE dans GITHUB_ENV
 * pour les étapes suivantes du workflow.
 */
import { appendFileSync, readFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

const version = JSON.parse(read('package.json')).version ?? '';
const appVersion = read('src/state/defaults.ts').match(/^export const APP_VERSION = '([^']+)';$/m)?.[1] ?? '';
const gradle = read('android/app/build.gradle');
const gradleVersion = gradle.match(/^\s*versionName "([^"]+)"$/m)?.[1] ?? '';
const versionCode = gradle.match(/^\s*versionCode (\d+)$/m)?.[1] ?? '';

console.log(
  `package.json=${version} src/state/defaults.ts=${appVersion} build.gradle=${gradleVersion} (versionCode ${versionCode})`,
);
if (!version || version !== appVersion || version !== gradleVersion || !versionCode) {
  console.log('::error::Versions incohérentes : mets à jour package.json, src/state/defaults.ts et android/app/build.gradle.');
  process.exit(1);
}
if (process.env.GITHUB_ENV) {
  appendFileSync(process.env.GITHUB_ENV, `VERSION=${version}\nVERSION_CODE=${versionCode}\n`);
}
