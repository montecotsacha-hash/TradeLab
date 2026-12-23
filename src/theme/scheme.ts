// Génération d'une palette Material 3 (rôles clairs/sombres) à partir d'une couleur d'accent.
// Les couleurs sont calculées en OKLCH puis converties en sRGB avec réduction de chroma
// pour rester dans le gamut. Aucune dépendance externe n'est nécessaire.

export const DEFAULT_ACCENT = '#6750A4';

export interface AccentPreset {
  name: string;
  hex: string;
}

export const ACCENT_PRESETS: AccentPreset[] = [
  { name: 'Violet', hex: '#6750A4' },
  { name: 'Indigo', hex: '#4F5DA8' },
  { name: 'Bleu océan', hex: '#2F6DA8' },
  { name: 'Turquoise', hex: '#00696E' },
  { name: 'Vert menthe', hex: '#2E6B4F' },
  { name: 'Ambre', hex: '#8A5A00' },
  { name: 'Orange brûlé', hex: '#A34D2A' },
  { name: 'Rose orchidée', hex: '#9C3F63' },
  { name: 'Framboise', hex: '#A43A4E' },
];

type RGB = [number, number, number];

export function parseHexColor(input: string): string | null {
  const raw = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(raw)) {
    return `#${raw
      .split('')
      .map((char) => char + char)
      .join('')
      .toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(raw)) return `#${raw.toUpperCase()}`;
  return null;
}

function hexToRgb(hex: string): RGB {
  const normalized = parseHexColor(hex) ?? DEFAULT_ACCENT;
  const value = parseInt(normalized.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function rgbToHex(rgb: RGB): string {
  const toHex = (channel: number) =>
    Math.max(0, Math.min(255, Math.round(channel * 255)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(rgb[0])}${toHex(rgb[1])}${toHex(rgb[2])}`.toUpperCase();
}

function srgbToLinear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
}

function linearToSrgb(channel: number): number {
  const clamped = Math.max(0, Math.min(1, channel));
  return clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
}

// sRGB linéaire -> OKLab
function linearToOklab(r: number, g: number, b: number): [number, number, number] {
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;
  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);
  return [
    0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
    1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
    0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
  ];
}

// OKLab -> sRGB linéaire (peut sortir du gamut)
function oklabToLinear(L: number, a: number, b: number): [number, number, number] {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

interface OklchSeed {
  L: number;
  C: number;
  h: number;
}

function hexToOklch(hex: string): OklchSeed {
  const [r, g, b] = hexToRgb(hex).map((channel) => srgbToLinear(channel / 255)) as RGB;
  const [L, a, bLab] = linearToOklab(r, g, b);
  const C = Math.sqrt(a * a + bLab * bLab);
  let h = (Math.atan2(bLab, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { L, C, h };
}

function inGamut(rgb: [number, number, number]): boolean {
  const epsilon = 0.0005;
  return rgb.every((channel) => channel >= -epsilon && channel <= 1 + epsilon);
}

function linearGamutToHex(rgb: [number, number, number]): string {
  return rgbToHex([
    linearToSrgb(rgb[0]),
    linearToSrgb(rgb[1]),
    linearToSrgb(rgb[2]),
  ]);
}

/** Convertit une couleur OKLCH en hex sRGB, en réduisant la chroma si nécessaire. */
function oklchToHex(L: number, C: number, hue: number): string {
  const rad = (hue * Math.PI) / 180;
  const attempt = (chroma: number) => oklabToLinear(L, chroma * Math.cos(rad), chroma * Math.sin(rad));
  let rgb = attempt(C);
  if (inGamut(rgb)) return linearGamutToHex(rgb);

  let low = 0;
  let high = C;
  for (let i = 0; i < 24; i += 1) {
    const mid = (low + high) / 2;
    rgb = attempt(mid);
    if (inGamut(rgb)) low = mid;
    else high = mid;
  }
  return linearGamutToHex(attempt(low));
}

interface Palette {
  tone: (tone: number, chromaFactor?: number) => string;
  hue: number;
  chroma: number;
}

function makePalette(hue: number, chroma: number): Palette {
  return {
    hue,
    chroma,
    tone: (tone, chromaFactor = 1) => oklchToHex(tone / 100, chroma * chromaFactor, hue),
  };
}

export type ColorSchemeVariables = Record<string, string>;

export interface ResolvedScheme {
  isDark: boolean;
  accent: string;
  variables: ColorSchemeVariables;
}

export function buildMaterialScheme(accentInput: string, isDark: boolean): ResolvedScheme {
  const accent = parseHexColor(accentInput) ?? DEFAULT_ACCENT;
  const seed = hexToOklch(accent);

  const chromatic = seed.C >= 0.008;
  const baseHue = chromatic ? seed.h : 0;
  const primaryChroma = chromatic ? Math.min(0.19, Math.max(0.06, seed.C * 1.32)) : seed.C;
  const primaryHue = baseHue;
  const secondaryHue = (baseHue + 16) % 360;
  const tertiaryHue = (baseHue + 62) % 360;
  const neutralHue = baseHue;
  const neutralChroma = Math.min(0.024, Math.max(0.006, seed.C * 0.22));
  const neutralVariantChroma = Math.min(0.05, Math.max(0.014, seed.C * 0.55));

  const primary = makePalette(primaryHue, primaryChroma);
  const secondary = makePalette(secondaryHue, primaryChroma * 0.5);
  const tertiary = makePalette(tertiaryHue, Math.min(0.18, primaryChroma * 0.95));
  const neutral = makePalette(neutralHue, neutralChroma);
  const neutralVariant = makePalette(neutralHue, neutralVariantChroma);
  const error = makePalette(27, 0.16);
  const positive = makePalette(152, 0.13);

  const vars: ColorSchemeVariables = isDark
    ? {
        '--md-primary': primary.tone(80),
        '--md-on-primary': primary.tone(20),
        '--md-primary-container': primary.tone(30),
        '--md-on-primary-container': primary.tone(90),
        '--md-secondary': secondary.tone(80),
        '--md-on-secondary': secondary.tone(20),
        '--md-secondary-container': secondary.tone(30),
        '--md-on-secondary-container': secondary.tone(90),
        '--md-tertiary': tertiary.tone(80),
        '--md-on-tertiary': tertiary.tone(20),
        '--md-tertiary-container': tertiary.tone(30),
        '--md-on-tertiary-container': tertiary.tone(90),
        '--md-error': error.tone(80),
        '--md-on-error': error.tone(20),
        '--md-error-container': error.tone(30),
        '--md-on-error-container': error.tone(90),
        '--md-background': neutral.tone(6),
        '--md-on-background': neutral.tone(90),
        '--md-surface': neutral.tone(6),
        '--md-on-surface': neutral.tone(90),
        '--md-surface-variant': neutralVariant.tone(30),
        '--md-on-surface-variant': neutralVariant.tone(80),
        '--md-outline': neutralVariant.tone(60),
        '--md-outline-variant': neutralVariant.tone(30),
        '--md-shadow': '#000000',
        '--md-scrim': '#000000',
        '--md-inverse-surface': neutral.tone(90),
        '--md-inverse-on-surface': neutral.tone(20),
        '--md-inverse-primary': primary.tone(40),
        '--md-surface-dim': neutral.tone(6),
        '--md-surface-bright': neutral.tone(24),
        '--md-surface-container-lowest': neutral.tone(4),
        '--md-surface-container-low': neutral.tone(10),
        '--md-surface-container': neutral.tone(12),
        '--md-surface-container-high': neutral.tone(17),
        '--md-surface-container-highest': neutral.tone(22),
        '--positive': positive.tone(80),
        '--on-positive': positive.tone(20),
        '--positive-container': positive.tone(30),
        '--on-positive-container': positive.tone(90),
        '--negative': error.tone(80),
        '--on-negative': error.tone(20),
        '--negative-container': error.tone(30),
        '--on-negative-container': error.tone(90),
      }
    : {
        '--md-primary': primary.tone(40),
        '--md-on-primary': primary.tone(100),
        '--md-primary-container': primary.tone(90),
        '--md-on-primary-container': primary.tone(10),
        '--md-secondary': secondary.tone(40),
        '--md-on-secondary': secondary.tone(100),
        '--md-secondary-container': secondary.tone(90),
        '--md-on-secondary-container': secondary.tone(10),
        '--md-tertiary': tertiary.tone(40),
        '--md-on-tertiary': tertiary.tone(100),
        '--md-tertiary-container': tertiary.tone(90),
        '--md-on-tertiary-container': tertiary.tone(10),
        '--md-error': error.tone(40),
        '--md-on-error': error.tone(100),
        '--md-error-container': error.tone(90),
        '--md-on-error-container': error.tone(10),
        '--md-background': neutral.tone(98),
        '--md-on-background': neutral.tone(10),
        '--md-surface': neutral.tone(98),
        '--md-on-surface': neutral.tone(10),
        '--md-surface-variant': neutralVariant.tone(90),
        '--md-on-surface-variant': neutralVariant.tone(30),
        '--md-outline': neutralVariant.tone(50),
        '--md-outline-variant': neutralVariant.tone(80),
        '--md-shadow': '#000000',
        '--md-scrim': '#000000',
        '--md-inverse-surface': neutral.tone(20),
        '--md-inverse-on-surface': neutral.tone(95),
        '--md-inverse-primary': primary.tone(80),
        '--md-surface-dim': neutral.tone(87),
        '--md-surface-bright': neutral.tone(98),
        '--md-surface-container-lowest': neutral.tone(100),
        '--md-surface-container-low': neutral.tone(96),
        '--md-surface-container': neutral.tone(94),
        '--md-surface-container-high': neutral.tone(92),
        '--md-surface-container-highest': neutral.tone(90),
        '--positive': positive.tone(43),
        '--on-positive': positive.tone(100),
        '--positive-container': positive.tone(90),
        '--on-positive-container': positive.tone(12),
        '--negative': error.tone(40),
        '--on-negative': error.tone(100),
        '--negative-container': error.tone(90),
        '--on-negative-container': error.tone(10),
      };

  vars['--accent-used'] = accent;
  return { isDark, accent, variables: vars };
}

export function applySchemeToDocument(scheme: ResolvedScheme): void {
  const root = document.documentElement;
  root.dataset.theme = scheme.isDark ? 'dark' : 'light';
  root.style.colorScheme = scheme.isDark ? 'dark' : 'light';
  for (const [name, value] of Object.entries(scheme.variables)) {
    root.style.setProperty(name, value);
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', scheme.variables['--md-surface']);
}
