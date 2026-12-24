import logoUrl from '../assets/logo.png';

export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <img
      className="brand-mark"
      src={logoUrl}
      width={size}
      height={size}
      alt="Logo TradeLab"
      draggable={false}
    />
  );
}
