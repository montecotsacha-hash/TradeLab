import { useId } from 'react';

export function BrandMark({ size = 40 }: { size?: number }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Logo TradeLab">
      <defs>
        <linearGradient id={`bg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--md-primary)" />
          <stop offset="100%" stopColor="var(--md-tertiary)" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="19" fill={`url(#bg-${id})`} />
      <path d="M14 42 L25 31 L33 37 L49 19" fill="none" stroke="var(--md-on-primary)" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
      <path d="M40 19 H49 V28" fill="none" stroke="var(--md-on-primary)" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
      <circle cx="25" cy="31" r="2.8" fill="var(--md-on-primary)" />
      <circle cx="33" cy="37" r="2.8" fill="var(--md-on-primary)" />
    </svg>
  );
}

export function BrandWordmark({ compact }: { compact?: boolean }) {
  return (
    <span className="brand-wordmark">
      <BrandMark size={compact ? 34 : 40} />
      <span className="brand-wordmark__text">
        Trade<span>Lab</span>
      </span>
    </span>
  );
}
