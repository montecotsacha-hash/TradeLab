import type { ReactNode } from 'react';
import type { IllustrationKey } from '../types';

const C = {
  bg: 'var(--md-surface-container-low)',
  surface: 'var(--md-surface-container-lowest)',
  primary: 'var(--md-primary)',
  primarySoft: 'var(--md-primary-container)',
  tertiary: 'var(--md-tertiary)',
  tertiarySoft: 'var(--md-tertiary-container)',
  positive: 'var(--positive)',
  negative: 'var(--negative)',
  outline: 'var(--md-outline-variant)',
  text: 'var(--md-on-surface-variant)',
  label: 'var(--md-on-primary)',
};

function Label({ x, y, children, fill = C.text, size = 11, anchor = 'middle' }: { x: number; y: number; children: string; fill?: string; size?: number; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <text x={x} y={y} fill={fill} fontSize={size} fontWeight={600} textAnchor={anchor} fontFamily="Roboto, system-ui, sans-serif">
      {children}
    </text>
  );
}

function Frame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 320 150" className="illustration-svg" role="img" aria-label={label}>
      <rect x="0" y="0" width="320" height="150" rx="20" fill={C.bg} />
      <circle cx="286" cy="24" r="34" fill={C.primarySoft} opacity="0.45" />
      <circle cx="28" cy="132" r="28" fill={C.tertiarySoft} opacity="0.4" />
      {children}
    </svg>
  );
}

function Candle({ x, open, close, high, low, up }: { x: number; open: number; close: number; high: number; low: number; up: boolean }) {
  const top = Math.min(open, close);
  const height = Math.max(4, Math.abs(open - close));
  return (
    <g>
      <line x1={x} y1={high} x2={x} y2={low} stroke={up ? C.positive : C.negative} strokeWidth="2" strokeLinecap="round" />
      <rect x={x - 6} y={top} width="12" height={height} rx="3" fill={up ? C.positive : C.negative} />
    </g>
  );
}

function renderIllustration(kind: IllustrationKey) {
  switch (kind) {
    case 'shares':
      return (
        <Frame label="Parts d’une entreprise">
          <rect x="40" y="84" width="42" height="42" rx="6" fill={C.primary} opacity="0.85" />
          <rect x="92" y="60" width="42" height="66" rx="6" fill={C.tertiary} opacity="0.85" />
          <rect x="144" y="94" width="42" height="32" rx="6" fill={C.primarySoft} />
          <path d="M48 74 L70 56 L96 62 L126 36 L160 44" fill="none" stroke={C.positive} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="126" cy="36" r="4.5" fill={C.positive} />
          <path d="M212 44 L250 62 L250 116 L212 98 Z" fill={C.tertiary} opacity="0.9" />
          <path d="M254 62 L282 48 L282 102 L254 116 Z" fill={C.primary} opacity="0.85" />
          <line x1="212" y1="80" x2="250" y2="98" stroke={C.surface} strokeWidth="2" opacity="0.6" />
          <Label x={232} y={132}>1 action = 1 part</Label>
          <Label x={78} y={46} anchor="start" fill={C.positive}>+ Valeur</Label>
        </Frame>
      );
    case 'crypto':
      return (
        <Frame label="Cryptomonnaies">
          <circle cx="92" cy="74" r="34" fill={C.primary} />
          <Label x={92} y={84} fill={C.label} size={28}>₿</Label>
          <circle cx="160" cy="86" r="24" fill={C.tertiary} />
          <Label x={160} y={95} fill={C.label} size={22}>Ξ</Label>
          <circle cx="222" cy="68" r="28" fill={C.primarySoft} />
          <Label x={222} y={78} fill={C.primary} size={24}>◎</Label>
          <path d="M52 120 C90 138 180 30 268 54" fill="none" stroke={C.outline} strokeWidth="2" strokeDasharray="5 6" strokeLinecap="round" />
          <Label x={160} y={138}>Réseaux décentralisés · 24 h/24</Label>
        </Frame>
      );
    case 'forex':
      return (
        <Frame label="Marché des devises">
          <circle cx="84" cy="72" r="30" fill={C.primary} />
          <Label x={84} y={82} fill={C.label} size={26}>€</Label>
          <circle cx="236" cy="72" r="30" fill={C.tertiary} />
          <Label x={236} y={82} fill={C.label} size={26}>$</Label>
          <path d="M128 60 H186" stroke={C.text} strokeWidth="3" strokeLinecap="round" />
          <path d="M178 52 L188 60 L178 68" fill="none" stroke={C.text} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M192 86 H134" stroke={C.text} strokeWidth="3" strokeLinecap="round" />
          <path d="M142 78 L132 86 L142 94" fill="none" stroke={C.text} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <Label x={160} y={128}>EUR / USD · une paire = deux devises</Label>
        </Frame>
      );
    case 'indices':
      return (
        <Frame label="Indice boursier">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <rect key={index} x={56 + index * 36} y={108 - index * 11} width="22" height={30 + index * 11} rx="5" fill={index % 2 === 0 ? C.primary : C.tertiary} opacity={0.55 + index * 0.07} />
          ))}
          <path d="M58 82 L96 74 L130 60 L166 56 L202 38 L242 28" fill="none" stroke={C.positive} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <Label x={160} y={138}>Un panier d’entreprises, pas un actif unique</Label>
        </Frame>
      );
    case 'commodities':
      return (
        <Frame label="Matières premières">
          <path d="M88 84 L156 84 L146 112 L98 112 Z" fill={C.tertiary} />
          <path d="M102 62 L142 62 L136 80 L108 80 Z" fill={C.primarySoft} />
          <path d="M224 44 C244 70 252 82 252 94 A28 28 0 0 1 196 94 C196 82 204 70 224 44 Z" fill={C.primary} />
          <path d="M212 98 A14 14 0 0 0 226 112" fill="none" stroke={C.surface} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <Label x={124} y={130}>Or</Label>
          <Label x={224} y={130}>Pétrole</Label>
        </Frame>
      );
    case 'market-order':
      return (
        <Frame label="Ordre au marché">
          <path d="M36 110 L76 92 L108 102 L142 70 L176 78 L212 50 L256 60 L284 38" fill="none" stroke={C.text} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="216" cy="48" r="17" fill={C.primary} />
          <path d="M216 38 L210 50 L216 47 L222 50 Z" fill={C.label} />
          <rect x="56" y="116" width="208" height="22" rx="11" fill={C.primarySoft} />
          <Label x={160} y={131} fill={C.text} size={11}>Exécution immédiate · prix non garanti</Label>
        </Frame>
      );
    case 'limit-order':
      return (
        <Frame label="Ordre limite">
          <line x1="36" y1="76" x2="284" y2="76" stroke={C.primary} strokeWidth="2.5" strokeDasharray="7 6" />
          <rect x="214" y="58" width="72" height="22" rx="11" fill={C.primary} />
          <Label x={250} y={73} fill={C.label} size={11}>Achat à 95 € max</Label>
          <path d="M44 44 L84 56 L120 46 L152 70 L176 96 L208 112 L246 122 L280 128" fill="none" stroke={C.text} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="154" cy="68" r="5" fill={C.positive} />
          <Label x={160} y={141}>Le marché doit atteindre votre prix</Label>
        </Frame>
      );
    case 'candlesticks':
      return (
        <Frame label="Chandeliers japonais">
          <line x1="36" y1="122" x2="286" y2="122" stroke={C.outline} strokeWidth="2" />
          <Candle x={64} open={86} close={58} high={42} low={98} up />
          <Candle x={98} open={58} close={72} high={46} low={86} up={false} />
          <Candle x={132} open={72} close={52} high={36} low={84} up />
          <Candle x={166} open={52} close={64} high={44} low={80} up={false} />
          <Candle x={200} open={64} close={40} high={28} low={72} up />
          <Candle x={234} open={40} close={48} high={30} low={64} up={false} />
          <Candle x={268} open={48} close={28} high={20} low={58} up />
          <Label x={64} y={138}>O · H · L · C</Label>
        </Frame>
      );
    case 'support-resistance':
      return (
        <Frame label="Support et résistance">
          <line x1="32" y1="40" x2="288" y2="40" stroke={C.negative} strokeWidth="2" strokeDasharray="7 6" />
          <line x1="32" y1="112" x2="288" y2="112" stroke={C.positive} strokeWidth="2" strokeDasharray="7 6" />
          <path d="M44 86 L76 46 L110 108 L146 44 L180 110 L214 42 L248 106 L276 62" fill="none" stroke={C.primary} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="76" cy="46" r="4.5" fill={C.negative} />
          <circle cx="110" cy="108" r="4.5" fill={C.positive} />
          <circle cx="146" cy="44" r="4.5" fill={C.negative} />
          <circle cx="180" cy="110" r="4.5" fill={C.positive} />
          <Label x={262} y={32} fill={C.negative} size={10}>Résistance</Label>
          <Label x={262} y={130} fill={C.positive} size={10}>Support</Label>
        </Frame>
      );
    case 'trend':
      return (
        <Frame label="Tendance haussière">
          <path d="M36 116 L72 88 L100 98 L138 62 L168 72 L206 40 L238 50 L282 24" fill="none" stroke={C.positive} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M268 24 L283 24 L283 39" fill="none" stroke={C.positive} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          {[72, 138, 206, 282].map((x, index) => (
            <circle key={x} cx={x} cy={[88, 62, 40, 24][index]} r="4.5" fill={C.surface} stroke={C.positive} strokeWidth="2.5" />
          ))}
          <line x1="40" y1="96" x2="276" y2="34" stroke={C.outline} strokeWidth="2" strokeDasharray="4 6" />
          <Label x={160} y={138}>Sommets et creux de plus en plus hauts</Label>
        </Frame>
      );
    case 'volatility':
      return (
        <Frame label="Volatilité">
          <path d="M36 86 C70 80 90 88 122 82 C150 78 170 86 202 80 C230 76 252 84 284 78" fill="none" stroke={C.primary} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M36 100 L58 52 L82 118 L106 40 L132 104 L156 30 L184 112 L210 46 L236 120 L262 58 L286 96" fill="none" stroke={C.tertiary} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <Label x={100} y={132} fill={C.primary}>Calme</Label>
          <Label x={214} y={138} fill={C.tertiary}>Très volatil</Label>
        </Frame>
      );
    case 'volumes':
      return (
        <Frame label="Volume">
          <path d="M36 52 L76 44 L108 60 L140 50 L172 70 L204 62 L236 42 L284 34" fill="none" stroke={C.primary} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          {[38, 66, 96, 126, 156, 186, 216, 246, 276].map((x, index) => {
            const heights = [18, 26, 14, 22, 30, 16, 48, 20, 10];
            return <rect key={x} x={x} y={124 - heights[index]} width="16" height={heights[index]} rx="4" fill={index === 6 ? C.tertiary : C.primary} opacity={index === 6 ? 0.95 : 0.45} />;
          })}
          <line x1="32" y1="124" x2="292" y2="124" stroke={C.outline} strokeWidth="2" />
          <Label x={232} y={66} fill={C.tertiary} size={10}>Pic de volume</Label>
        </Frame>
      );
    case 'indicators':
      return (
        <Frame label="Indicateurs techniques">
          <path d="M36 96 L64 82 L90 92 L118 68 L146 78 L174 54 L202 66 L232 44 L260 58 L286 34" fill="none" stroke={C.text} strokeWidth="2" strokeLinecap="round" opacity="0.75" />
          <path d="M36 100 C90 90 140 72 200 60 C232 54 258 44 286 40" fill="none" stroke={C.primary} strokeWidth="3.2" strokeLinecap="round" />
          <rect x="46" y="112" width="228" height="14" rx="7" fill={C.outline} opacity="0.6" />
          <rect x="46" y="112" width="158" height="14" rx="7" fill={C.tertiary} />
          <circle cx="204" cy="119" r="8" fill={C.tertiary} stroke={C.surface} strokeWidth="2.5" />
          <Label x={74} y={138} fill={C.primary}>Moyenne mobile</Label>
          <Label x={248} y={138} fill={C.tertiary}>RSI</Label>
        </Frame>
      );
    case 'risk-reward':
      return (
        <Frame label="Ratio risque rendement">
          <rect x="56" y="30" width="132" height="42" rx="10" fill={C.positive} opacity="0.22" />
          <rect x="56" y="78" width="66" height="42" rx="10" fill={C.negative} opacity="0.22" />
          <line x1="40" y1="74" x2="220" y2="74" stroke={C.text} strokeWidth="2" strokeDasharray="5 5" />
          <Label x={122} y={56} fill={C.positive} size={12}>Gain visé : 2 R</Label>
          <Label x={89} y={104} fill={C.negative} size={12}>Risque : 1 R</Label>
          <circle cx="206" cy="74" r="6" fill={C.primary} />
          <Label x={258} y={64} fill={C.primary} size={12}>Entrée</Label>
          <Label x={264} y={44} fill={C.positive} size={10}>Objectif</Label>
          <Label x={264} y={108} fill={C.negative} size={10}>Stop</Label>
          <line x1="240" y1="48" x2="240" y2="104" stroke={C.outline} strokeWidth="2" strokeDasharray="3 5" />
        </Frame>
      );
    case 'position-size':
      return (
        <Frame label="Taille de position">
          <rect x="42" y="48" width="128" height="66" rx="14" fill={C.primarySoft} />
          <rect x="42" y="48" width="128" height="20" rx="10" fill={C.primary} opacity="0.7" />
          <circle cx="170" cy="92" r="14" fill={C.primary} />
          <Label x={106} y={88} fill={C.text} size={12}>Capital 10 000 €</Label>
          <rect x="196" y="42" width="36" height="72" rx="9" fill={C.outline} opacity="0.45" />
          <rect x="196" y="42" width="36" height="10" rx="5" fill={C.negative} />
          <Label x={214} y={132} fill={C.negative} size={11}>1 % = 100 € de risque</Label>
          <Label x={112} y={132} fill={C.text} size={11}>Quantité = risque ÷ distance au stop</Label>
        </Frame>
      );
    case 'diversification':
      return (
        <Frame label="Diversification">
          <circle cx="104" cy="74" r="42" fill={C.primarySoft} />
          <path d="M104 74 L104 32 A42 42 0 0 1 142 94 Z" fill={C.primary} />
          <path d="M104 74 L142 94 A42 42 0 0 1 70 104 Z" fill={C.tertiary} opacity="0.85" />
          <path d="M104 74 L70 104 A42 42 0 0 1 104 32 Z" fill={C.positive} opacity="0.55" />
          <circle cx="104" cy="74" r="12" fill={C.bg} />
          <rect x="184" y="44" width="44" height="44" rx="12" fill={C.primary} opacity="0.85" />
          <rect x="236" y="44" width="44" height="44" rx="12" fill={C.tertiary} opacity="0.85" />
          <rect x="184" y="96" width="44" height="24" rx="10" fill={C.positive} opacity="0.65" />
          <rect x="236" y="96" width="44" height="24" rx="10" fill={C.negative} opacity="0.45" />
          <Label x={232} y={140}>Plusieurs actifs, plusieurs secteurs</Label>
        </Frame>
      );
    case 'leverage':
      return (
        <Frame label="Effet de levier">
          <rect x="48" y="84" width="52" height="32" rx="8" fill={C.primary} />
          <Label x={74} y={105} fill={C.label} size={12}>100 €</Label>
          <path d="M112 100 H140" stroke={C.text} strokeWidth="2.5" strokeDasharray="4 4" />
          <rect x="150" y="42" width="112" height="74" rx="14" fill={C.tertiary} opacity="0.85" />
          <Label x={206} y={74} fill={C.label} size={16}>×5</Label>
          <Label x={206} y={94} fill={C.label} size={11}>500 € exposés</Label>
          <path d="M182 132 L238 132" stroke={C.negative} strokeWidth="6" strokeLinecap="round" />
          <Label x={250} y={136} fill={C.negative} size={10} anchor="start">−10 % = −50 €</Label>
        </Frame>
      );
    case 'journal':
      return (
        <Frame label="Journal de trading">
          <rect x="78" y="28" width="164" height="96" rx="12" fill={C.surface} />
          <rect x="78" y="28" width="20" height="96" rx="8" fill={C.primary} />
          <line x1="114" y1="50" x2="224" y2="50" stroke={C.outline} strokeWidth="4" strokeLinecap="round" />
          <line x1="114" y1="68" x2="206" y2="68" stroke={C.outline} strokeWidth="4" strokeLinecap="round" />
          <line x1="114" y1="86" x2="218" y2="86" stroke={C.outline} strokeWidth="4" strokeLinecap="round" />
          <circle cx="226" cy="104" r="13" fill={C.positive} />
          <path d="M220 104 L225 109 L233 99" fill="none" stroke={C.surface} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <Label x={160} y={142}>Pourquoi · Hypothèse · Ce que j’ai appris</Label>
        </Frame>
      );
    case 'scenario':
      return (
        <Frame label="Scénario et invalidation">
          <circle cx="70" cy="74" r="13" fill={C.primary} />
          <Label x={70} y={112} fill={C.text} size={11}>Entrée</Label>
          <path d="M86 68 C130 64 144 46 194 42" fill="none" stroke={C.positive} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M86 80 C130 84 144 100 194 106" fill="none" stroke={C.negative} strokeWidth="3.2" strokeLinecap="round" />
          <rect x="200" y="28" width="88" height="28" rx="11" fill={C.positive} opacity="0.22" />
          <Label x={244} y={46} fill={C.positive} size={11}>Objectif atteint</Label>
          <rect x="200" y="92" width="88" height="28" rx="11" fill={C.negative} opacity="0.2" />
          <Label x={244} y={110} fill={C.negative} size={11}>Stop touché</Label>
          <Label x={160} y={140}>Décider avant, pas pendant</Label>
        </Frame>
      );
    case 'thinking':
      return (
        <Frame label="Réflexion et discipline">
          <circle cx="140" cy="72" r="36" fill={C.primarySoft} />
          <path d="M128 88 C128 74 118 72 118 60 C118 44 134 36 148 40 C164 44 168 62 158 74 L156 88 Z" fill={C.primary} opacity="0.9" />
          <circle cx="188" cy="46" r="5" fill={C.tertiary} />
          <circle cx="204" cy="34" r="8" fill={C.tertiary} opacity="0.8" />
          <circle cx="228" cy="22" r="11" fill={C.tertiary} opacity="0.6" />
          <rect x="198" y="92" width="76" height="26" rx="13" fill={C.surface} />
          <Label x={236} y={109} fill={C.text} size={11}>Et si… ?</Label>
          <Label x={122} y={136}>FOMO · peur · plan écrit</Label>
        </Frame>
      );
    case 'chart':
    default:
      return (
        <Frame label="Graphique de cours">
          <path d="M36 112 C64 98 82 110 106 88 C130 66 150 82 174 62 C198 42 222 58 250 38 L284 28" fill="none" stroke={C.primary} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M36 112 C64 98 82 110 106 88 C130 66 150 82 174 62 C198 42 222 58 250 38 L284 28 L284 124 L36 124 Z" fill={C.primary} opacity="0.14" />
          <line x1="32" y1="124" x2="292" y2="124" stroke={C.outline} strokeWidth="2" />
          <Label x={160} y={140}>Prix · temps</Label>
        </Frame>
      );
  }
}

export function LessonIllustration({ kind, caption }: { kind: IllustrationKey; caption?: string }) {
  return (
    <figure className="lesson-illustration">
      {renderIllustration(kind)}
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
