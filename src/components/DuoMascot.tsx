import { motion } from 'motion/react';

/**
 * Mascotte de l'Academy : un petit hibou-robot vert inspiré des applis
 * d'apprentissage ludiques. Animations désactivées automatiquement en mode
 * « animations réduites » via MotionConfig.
 */
export function DuoMascot({
  size = 128,
  mood = 'happy',
  className,
}: {
  size?: number;
  mood?: 'happy' | 'cheer' | 'think' | 'sad';
  className?: string;
}) {
  const cheer = mood === 'cheer';
  const sad = mood === 'sad';

  return (
    <motion.svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 160 160"
      role="img"
      aria-label="Mascotte TradeLab Academy"
      animate={
        cheer
          ? { y: [0, -10, 0], rotate: [0, -4, 4, 0] }
          : { y: [0, -5, 0], rotate: [0, 1.4, -1.4, 0] }
      }
      transition={{ duration: cheer ? 0.9 : 3.2, repeat: Infinity, ease: 'easeInOut' }}
      style={{ overflow: 'visible', flex: 'none' }}
    >
      <defs>
        <linearGradient id="duo-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6FDD1A" />
          <stop offset="100%" stopColor="#4FBF00" />
        </linearGradient>
      </defs>

      {/* ombre au sol */}
      <ellipse cx="80" cy="151" rx="42" ry="7" fill="rgb(0 0 0 / 0.16)" />

      {/* pattes */}
      <ellipse cx="58" cy="143" rx="15" ry="7" fill="#FFC800" />
      <ellipse cx="102" cy="143" rx="15" ry="7" fill="#FFC800" />
      <path d="M49 143h6M56 143h5M94 143h6M101 143h5" stroke="#E0A800" strokeWidth="2" strokeLinecap="round" />

      {/* oreilles / plumes */}
      <path d="M32 40 L22 10 L54 24 Z" fill="#46A302" />
      <path d="M128 40 L138 10 L106 24 Z" fill="#46A302" />

      {/* corps */}
      <path
        d="M80 14 C112 14 136 43 136 84 C136 121 112 141 80 141 C48 141 24 121 24 84 C24 43 48 14 80 14 Z"
        fill="url(#duo-body)"
      />
      {/* reflet */}
      <path
        d="M48 34 C61 21 84 18 100 23 C82 24 64 31 53 45 C48 50 43 42 48 34 Z"
        fill="#9BF25A"
        opacity="0.65"
      />

      {/* ventre */}
      <ellipse cx="80" cy="108" rx="36" ry="26" fill="#EAFBD8" />
      <path d="M64 104 q8 6 16 0 M80 104 q8 6 16 0 M72 116 q8 5 16 0" stroke="#B5E98C" strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* ailes */}
      <motion.g
        style={{ transformOrigin: '26px 88px' }}
        animate={cheer ? { rotate: [0, -34, -6, -34, 0] } : { rotate: [0, -5, 0] }}
        transition={{ duration: cheer ? 1.1 : 3.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ellipse cx="24" cy="90" rx="15" ry="28" fill="#46A302" />
        <path d="M20 82 q8 8 2 20 M27 78 q7 10 1 22" stroke="#3A8A02" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </motion.g>
      <motion.g
        style={{ transformOrigin: '134px 88px' }}
        animate={cheer ? { rotate: [0, 34, 6, 34, 0] } : { rotate: [0, 5, 0] }}
        transition={{ duration: cheer ? 1.1 : 3.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ellipse cx="136" cy="90" rx="15" ry="28" fill="#46A302" />
        <path d="M140 82 q-8 8 -2 20 M133 78 q-7 10 -1 22" stroke="#3A8A02" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </motion.g>

      {/* joues */}
      <ellipse cx="36" cy="98" rx="8" ry="5" fill="#FF9600" opacity="0.32" />
      <ellipse cx="124" cy="98" rx="8" ry="5" fill="#FF9600" opacity="0.32" />

      {/* yeux */}
      <motion.g
        style={{ transformOrigin: '80px 68px' }}
        animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
        transition={{ duration: 0.42, times: [0, 0.44, 0.5, 0.56, 1], repeat: Infinity, repeatDelay: 3.4, ease: 'easeInOut' }}
      >
        <circle cx="57" cy="68" r="22" fill="#FFFFFF" />
        <circle cx="103" cy="68" r="22" fill="#FFFFFF" />
        <motion.g
          animate={sad ? { y: 5 } : cheer ? { y: [0, -2, 0] } : { x: [0, 4, 0, -3, 0], y: 0 }}
          transition={{ duration: cheer ? 0.9 : 4.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <circle cx="59" cy="69" r="11" fill="#2F3133" />
          <circle cx="104" cy="69" r="11" fill="#2F3133" />
          <circle cx="55" cy="64" r="4" fill="#FFFFFF" />
          <circle cx="100" cy="64" r="4" fill="#FFFFFF" />
        </motion.g>
      </motion.g>

      {/* sourcils */}
      <path
        d={sad ? 'M42 42 L68 48 M118 42 L92 48' : cheer ? 'M40 40 Q54 31 68 39 M120 40 Q106 31 92 39' : 'M42 43 Q54 38 68 41 M118 43 Q106 38 92 41'}
        stroke="#3A8A02"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />

      {/* bec */}
      <path d="M80 77 L96 91 L80 104 L64 91 Z" fill="#FFC800" />
      <path d="M80 88 L91 92 L80 94 Z" fill="#F0A500" />

      {/* étincelles quand la mascotte est contente */}
      {cheer ? (
        <>
          <motion.path
            d="M14 44 l5 8 l8 4 l-8 4 l-5 8 l-5 -8 l-8 -4 l8 -4 Z"
            fill="#FFC800"
            animate={{ scale: [0.7, 1.1, 0.7], rotate: [0, 20, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '14px 52px' }}
          />
          <motion.path
            d="M146 52 l4 6 l6 3 l-6 3 l-4 6 l-4 -6 l-6 -3 l6 -3 Z"
            fill="#FF9600"
            animate={{ scale: [1.1, 0.7, 1.1], rotate: [0, -20, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '146px 58px' }}
          />
        </>
      ) : null}
    </motion.svg>
  );
}
