import { useId } from 'react';
import { motion } from 'motion/react';
import { useAppReducedMotion } from '../services/motion';

/**
 * Mascotte de TradeLab Academy : « Nova », un petit robot bleu à visière et
 * antenne, avec un écran de cotations sur la poitrine. Ce personnage original
 * remplace l'ancien hibou vert. Les animations suivent le réglage d'animations
 * de TradeLab (« Réduites » ou « Système » avec appareil réduit les coupent).
 */
export function Mascot({
  size = 128,
  mood = 'happy',
  className,
}: {
  size?: number;
  mood?: 'happy' | 'cheer' | 'think' | 'sad';
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  // Suit le réglage de TradeLab (data-motion), pas directement la préférence système.
  const reduced = useAppReducedMotion();
  const cheer = mood === 'cheer';
  const sad = mood === 'sad';
  const think = mood === 'think';
  const animate = !reduced;
  const bodyId = `nova-body-${uid}`;
  const visorId = `nova-visor-${uid}`;
  const glowId = `nova-glow-${uid}`;

  return (
    <motion.svg
      // Remonte le SVG quand le réglage change : aucune animation résiduelle ne continue après « Réduites ».
      key={reduced ? 'reduced' : 'full'}
      className={className}
      width={size}
      height={size}
      viewBox="0 0 160 160"
      role="img"
      aria-label="Nova, la mascotte robot de TradeLab Academy"
      animate={
        animate
          ? cheer
            ? { y: [0, -10, 0], rotate: [0, -3, 3, 0] }
            : { y: [0, -5, 0], rotate: [0, 1.2, -1.2, 0] }
          : undefined
      }
      transition={{ duration: cheer ? 0.85 : 3.4, repeat: Infinity, ease: 'easeInOut' }}
      style={{ overflow: 'visible', flex: 'none' }}
    >
      <defs>
        <linearGradient id={bodyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6C9BFF" />
          <stop offset="55%" stopColor="#3F73F2" />
          <stop offset="100%" stopColor="#2C55C9" />
        </linearGradient>
        <linearGradient id={visorId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B2547" />
          <stop offset="100%" stopColor="#0D142B" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFD166" />
          <stop offset="100%" stopColor="#FF9F1C" />
        </radialGradient>
      </defs>

      {/* ombre au sol */}
      <ellipse cx="80" cy="151" rx="40" ry="6.5" fill="rgb(0 0 0 / 0.16)" />

      {/* antenne */}
      <path d="M80 24 C80 17 84 14 87 10" fill="none" stroke="#23305C" strokeWidth="5" strokeLinecap="round" />
      <motion.circle
        cx="89"
        cy="8"
        r="6.5"
        fill={`url(#${glowId})`}
        animate={animate ? { scale: [0.9, 1.18, 0.9], opacity: [0.85, 1, 0.85] } : undefined}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '89px 8px' }}
      />

      {/* pieds */}
      <rect x="47" y="132" width="26" height="14" rx="7" fill="#1E2C59" />
      <rect x="87" y="132" width="26" height="14" rx="7" fill="#1E2C59" />
      <rect x="53" y="137" width="10" height="4" rx="2" fill="#FFB84D" />
      <rect x="97" y="137" width="10" height="4" rx="2" fill="#FFB84D" />

      {/* corps */}
      <rect x="35" y="72" width="90" height="65" rx="28" fill={`url(#${bodyId})`} />
      <path d="M47 86 C54 77 67 75 77 76 C64 78 55 83 50 92 C47 96 43 91 47 86 Z" fill="#B7CDFF" opacity="0.65" />

      {/* écran de cotations sur la poitrine */}
      <rect x="55" y="88" width="50" height="34" rx="11" fill="#0F1730" stroke="#8FB0FF" strokeOpacity="0.4" strokeWidth="1.5" />
      {[
        { x: 63, height: 10, base: 113, color: '#FF8B5C' },
        { x: 72, height: 18, base: 113, color: '#4ADE80' },
        { x: 81, height: 13, base: 113, color: '#FF8B5C' },
        { x: 90, height: 22, base: 113, color: '#4ADE80' },
      ].map((bar) => {
        const initialTop = bar.base - bar.height;
        return (
          <motion.rect
            key={bar.x}
            x={bar.x}
            width="5.5"
            rx="2.75"
            fill={bar.color}
            initial={false}
            animate={
              animate
                ? {
                    y: [initialTop, initialTop - 5, initialTop + 2, initialTop],
                    height: [bar.height, bar.height + 5, bar.height - 2, bar.height],
                  }
                : { y: initialTop, height: bar.height }
            }
            transition={{ duration: 1.6 + bar.x * 0.012, repeat: Infinity, ease: 'easeInOut', delay: bar.x * 0.03 }}
          />
        );
      })}

      {/* bras */}
      <motion.g
        style={{ transformOrigin: '38px 88px' }}
        animate={animate ? (cheer ? { rotate: [0, 38, 8, 38, 0] } : { rotate: [0, -6, 0] }) : undefined}
        transition={{ duration: cheer ? 0.9 : 3.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <rect x="18" y="82" width="24" height="15" rx="7.5" fill="#2C55C9" />
        <circle cx="19" cy="89.5" r="8.5" fill="#FFB84D" />
        <circle cx="19" cy="89.5" r="3.4" fill="#FFF1CC" />
      </motion.g>
      <motion.g
        style={{ transformOrigin: '122px 88px' }}
        animate={animate ? (cheer ? { rotate: [0, -38, -8, -38, 0] } : { rotate: [0, 6, 0] }) : undefined}
        transition={{ duration: cheer ? 0.9 : 3.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <rect x="118" y="82" width="24" height="15" rx="7.5" fill="#2C55C9" />
        <circle cx="141" cy="89.5" r="8.5" fill="#FFB84D" />
        <circle cx="141" cy="89.5" r="3.4" fill="#FFF1CC" />
      </motion.g>

      {/* casque */}
      <rect x="25" y="20" width="110" height="66" rx="31" fill="#EEF3FF" />
      <rect x="25" y="20" width="110" height="66" rx="31" fill="none" stroke="#C5D6FF" strokeWidth="2" />
      {/* oreillettes */}
      <rect x="15" y="43" width="15" height="28" rx="7.5" fill="#FFB84D" />
      <rect x="130" y="43" width="15" height="28" rx="7.5" fill="#FFB84D" />
      <rect x="18" y="49" width="4" height="16" rx="2" fill="#FFE0A6" opacity="0.7" />
      <rect x="138" y="49" width="4" height="16" rx="2" fill="#FFE0A6" opacity="0.7" />

      {/* visière et yeux */}
      <rect x="37" y="31" width="86" height="45" rx="21" fill={`url(#${visorId})`} />
      <rect x="43" y="35" width="30" height="7" rx="3.5" fill="#FFFFFF" opacity="0.1" />
      <motion.g
        animate={
          animate
            ? { scaleY: [1, 1, 0.12, 1, 1] }
            : undefined
        }
        transition={{ duration: 0.42, times: [0, 0.44, 0.5, 0.56, 1], repeat: Infinity, repeatDelay: 3.6, ease: 'easeInOut' }}
        style={{ transformOrigin: '80px 53px' }}
      >
        {sad ? (
          <>
            <path d="M52 50 Q60 57 68 50" fill="none" stroke="#7FE3FF" strokeWidth="6" strokeLinecap="round" />
            <path d="M92 50 Q100 57 108 50" fill="none" stroke="#7FE3FF" strokeWidth="6" strokeLinecap="round" />
          </>
        ) : (
          <>
            <motion.g
              animate={animate ? (cheer ? { y: [0, -2, 0] } : think ? { x: [0, 3, 0] } : { x: [0, 3, 0, -2, 0] }) : undefined}
              transition={{ duration: cheer ? 0.8 : 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <rect x="52" y="44" width="15" height={cheer ? 18 : 17} rx="7.5" fill="#7FE3FF" />
              <rect x="93" y="44" width="15" height={cheer ? 18 : 17} rx="7.5" fill="#7FE3FF" />
              <circle cx="57" cy="49" r="2.6" fill="#FFFFFF" />
              <circle cx="98" cy="49" r="2.6" fill="#FFFFFF" />
            </motion.g>
          </>
        )}
      </motion.g>
      {/* sourire */}
      <path
        d={
          sad
            ? 'M70 66 Q80 60 90 66'
            : cheer
              ? 'M67 62 Q80 73 93 62'
              : 'M70 63 Q80 69 90 63'
        }
        fill="none"
        stroke="#7FE3FF"
        strokeWidth="4.5"
        strokeLinecap="round"
      />

      {/* étincelles quand Nova est content */}
      {cheer ? (
        <>
          <motion.path
            d="M14 34 l4 7 l7 3.5 l-7 3.5 l-4 7 l-4 -7 l-7 -3.5 l7 -3.5 Z"
            fill="#FFB84D"
            animate={animate ? { scale: [0.7, 1.15, 0.7], rotate: [0, 20, 0] } : undefined}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '14px 42px' }}
          />
          <motion.path
            d="M146 28 l3.5 6 l6 3 l-6 3 l-3.5 6 l-3.5 -6 l-6 -3 l6 -3 Z"
            fill="#7FE3FF"
            animate={animate ? { scale: [1.1, 0.7, 1.1], rotate: [0, -20, 0] } : undefined}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '146px 34px' }}
          />
        </>
      ) : null}

      {/* bulle de réflexion */}
      {think ? (
        <g>
          <circle cx="136" cy="24" r="4" fill="#EEF3FF" />
          <circle cx="143" cy="15" r="6" fill="#EEF3FF" />
          <circle cx="143" cy="15" r="2.4" fill="#3F73F2" />
        </g>
      ) : null}
    </motion.svg>
  );
}
