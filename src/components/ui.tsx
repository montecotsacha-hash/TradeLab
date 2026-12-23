import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, animate, motion, useMotionValue } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Info,
  Loader2,
  X,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import type { QuoteStatusKind } from '../types';
import { useUI } from '../state/UIContext';
import { shouldDismissSheet } from '../services/gestures';
import { initialsFromName } from '../utils/text';

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

// ── Boutons ─────────────────────────────────────────────────────────────────

type ButtonVariant = 'filled' | 'tonal' | 'outlined' | 'text' | 'danger' | 'elevated';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  loading?: boolean;
  icon?: LucideIcon;
  trailingIcon?: LucideIcon;
}

export function Button({
  variant = 'filled',
  size = 'md',
  fullWidth,
  loading,
  icon: Icon,
  trailingIcon: Trailing,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx('btn', `btn--${variant}`, size !== 'md' && `btn--${size}`, fullWidth && 'btn--full', className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Loader2 className="btn__icon spin" size={18} aria-hidden /> : Icon ? <Icon className="btn__icon" size={18} aria-hidden /> : null}
      {children ? <span className="btn__label">{children}</span> : null}
      {Trailing ? <Trailing className="btn__icon" size={18} aria-hidden /> : null}
    </button>
  );
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  icon: LucideIcon;
  variant?: 'standard' | 'tonal' | 'filled' | 'outlined';
  size?: 'sm' | 'md';
  selected?: boolean;
}

export function IconButton({ label, icon: Icon, variant = 'standard', size = 'md', selected, className, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      className={cx('icon-btn', `icon-btn--${variant}`, size === 'sm' && 'icon-btn--sm', selected && 'is-selected', className)}
      aria-label={label}
      title={label}
      aria-pressed={selected}
      {...rest}
    >
      <Icon size={20} aria-hidden />
    </button>
  );
}

// ── Surfaces ────────────────────────────────────────────────────────────────

export interface CardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onClick'> {
  variant?: 'filled' | 'outlined' | 'elevated' | 'tonal';
  interactive?: boolean;
  onClick?: () => void;
  children?: ReactNode;
}

export function Card({ variant = 'filled', interactive, onClick, className, children, ...rest }: CardProps) {
  const clickable = interactive || Boolean(onClick);
  if (clickable) {
    return (
      <div
        role="button"
        tabIndex={0}
        className={cx('card', `card--${variant}`, 'card--interactive', className)}
        onClick={onClick}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onClick?.();
          }
        }}
        {...rest}
      >
        {children}
      </div>
    );
  }
  return (
    <div className={cx('card', `card--${variant}`, className)} {...rest}>
      {children}
    </div>
  );
}

export function Chip({
  selected,
  onClick,
  icon: Icon,
  children,
  className,
  title,
}: {
  selected?: boolean;
  onClick?: () => void;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
  title?: string;
}) {
  const content = (
    <>
      {Icon ? <Icon size={16} aria-hidden /> : null}
      <span>{children}</span>
    </>
  );
  if (onClick) {
    return (
      <button type="button" className={cx('chip', 'chip--filter', selected && 'is-selected', className)} aria-pressed={selected} onClick={onClick} title={title}>
        {content}
      </button>
    );
  }
  return (
    <span className={cx('chip', selected && 'is-selected', className)} title={title}>
      {content}
    </span>
  );
}

export function SegmentedButtons<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
  size = 'md',
}: {
  options: { value: T; label: string; icon?: LucideIcon }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
  size?: 'sm' | 'md';
}) {
  return (
    <div className={cx('segmented', size === 'sm' && 'segmented--sm', className)} role="group" aria-label={label}>
      {options.map((option) => {
        const active = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            className={cx('segmented__btn', active && 'is-selected')}
            aria-pressed={active}
            onClick={() => onChange(option.value)}
          >
            {active ? <motion.span layoutId="segmented-indicator" className="segmented__indicator" aria-hidden /> : null}
            {Icon ? <Icon size={16} aria-hidden /> : null}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ── Formulaire ──────────────────────────────────────────────────────────────

const FIELD_CLASS = 'field';

export function FieldShell({
  id,
  label,
  hint,
  error,
  optional,
  children,
  className,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string | null;
  optional?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx(FIELD_CLASS, error && 'has-error', className)}>
      <label className="field__label" htmlFor={id}>
        {label}
        {optional ? <span className="field__optional">facultatif</span> : null}
      </label>
      {children}
      {error ? (
        <p className="field__error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="field__hint">{hint}</p>
      ) : null}
    </div>
  );
}

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'prefix'> {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  hint?: string;
  error?: string | null;
  optional?: boolean;
  suffix?: ReactNode;
}

export function TextField({
  label,
  value,
  onValueChange,
  hint,
  error,
  optional,
  suffix,
  className,
  id,
  ...rest
}: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FieldShell id={inputId} label={label} hint={hint} error={error} optional={optional} className={className}>
      <div className="field__control">
        <input
          id={inputId}
          className="field__input num"
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          aria-invalid={Boolean(error) || undefined}
          {...rest}
        />
        {suffix ? <span className="field__suffix">{suffix}</span> : null}
      </div>
    </FieldShell>
  );
}

export interface TextAreaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  hint?: string;
  error?: string | null;
  optional?: boolean;
}

export function TextArea({ label, value, onValueChange, hint, error, optional, className, id, ...rest }: TextAreaProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FieldShell id={inputId} label={label} hint={hint} error={error} optional={optional} className={className}>
      <textarea
        id={inputId}
        className="field__input field__input--area"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        aria-invalid={Boolean(error) || undefined}
        {...rest}
      />
    </FieldShell>
  );
}

export function SelectField<T extends string>({
  label,
  value,
  onChange,
  options,
  hint,
  disabled,
  optional,
  className,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; disabled?: boolean }[];
  hint?: string;
  disabled?: boolean;
  optional?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} optional={optional} className={className}>
      <div className="field__control field__control--select">
        <select id={id} className="field__input field__select" value={value} onChange={(event) => onChange(event.target.value as T)} disabled={disabled}>
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown size={18} className="field__chevron" aria-hidden />
      </div>
    </FieldShell>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <label className={cx('switch-row', disabled && 'is-disabled')}>
      <span className="switch-row__text">
        <span className="switch-row__label">{label}</span>
        {description ? <span className="switch-row__desc">{description}</span> : null}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        className={cx('switch', checked && 'is-on')}
        onClick={() => onChange(!checked)}
      >
        <span className="switch__thumb" />
      </button>
    </label>
  );
}

// ── Retours visuels ─────────────────────────────────────────────────────────

export function Progress({ value, label, tone = 'primary' }: { value: number; label?: string; tone?: 'primary' | 'positive' | 'tertiary' }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      className={cx('progress', `progress--${tone}`)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      aria-label={label}
    >
      <div className="progress__bar" style={{ width: `${clamped}%` }} />
    </div>
  );
}

export function Skeleton({ width, height = 16, radius = 10, className }: { width?: string | number; height?: number; radius?: number; className?: string }) {
  return <span className={cx('skeleton', className)} style={{ width: width ?? '100%', height, borderRadius: radius }} aria-hidden />;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  compact,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={cx('empty-state', compact && 'empty-state--compact')}>
      <span className="empty-state__icon" aria-hidden>
        <Icon size={compact ? 22 : 28} />
      </span>
      <div className="empty-state__body">
        <h3 className="empty-state__title">{title}</h3>
        {description ? <p className="empty-state__desc">{description}</p> : null}
        {action ? <div className="empty-state__action">{action}</div> : null}
      </div>
    </div>
  );
}

export function Callout({
  tone = 'info',
  title,
  children,
  icon,
  action,
}: {
  tone?: 'info' | 'warning' | 'error' | 'success' | 'primary';
  title?: string;
  children?: ReactNode;
  icon?: LucideIcon;
  action?: ReactNode;
}) {
  const defaultIcon = tone === 'error' ? XCircle : tone === 'warning' ? AlertTriangle : tone === 'success' ? CheckCircle2 : Info;
  const Icon = icon ?? defaultIcon;
  return (
    <div className={cx('callout', `callout--${tone}`)} role={tone === 'error' || tone === 'warning' ? 'alert' : undefined}>
      <Icon size={18} className="callout__icon" aria-hidden />
      <div className="callout__body">
        {title ? <p className="callout__title">{title}</p> : null}
        {children ? <div className="callout__text">{children}</div> : null}
      </div>
      {action ? <div className="callout__action">{action}</div> : null}
    </div>
  );
}

const DATA_BADGE_META: Record<QuoteStatusKind, { icon: LucideIcon; className: string }> = {
  realtime: { icon: CheckCircle2, className: 'data-badge--realtime' },
  delayed: { icon: Info, className: 'data-badge--delayed' },
  simulated: { icon: Info, className: 'data-badge--simulated' },
  stale: { icon: AlertTriangle, className: 'data-badge--stale' },
  unavailable: { icon: XCircle, className: 'data-badge--unavailable' },
};

export function DataBadge({ kind, label, title, compact }: { kind: QuoteStatusKind; label: string; title?: string; compact?: boolean }) {
  const meta = DATA_BADGE_META[kind] ?? DATA_BADGE_META.unavailable;
  const Icon = meta.icon;
  return (
    <span className={cx('data-badge', meta.className, compact && 'data-badge--compact')} title={title}>
      <Icon size={compact ? 12 : 13} aria-hidden />
      <span>{label}</span>
    </span>
  );
}

export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const seed = name.trim().charCodeAt(0) || 84;
  const hue = (seed * 47) % 360;
  return (
    <span
      className="avatar"
      style={{ width: size, height: size, fontSize: size * 0.36, background: `oklch(0.82 0.06 ${hue})`, color: `oklch(0.26 0.06 ${hue})` }}
      aria-hidden="true"
    >
      {initialsFromName(name, 'TL')}
    </span>
  );
}

export function AnimatedNumber({
  value,
  format,
  className,
  duration = 550,
}: {
  value: number;
  format: (value: number) => string;
  className?: string;
  duration?: number;
}) {
  const [display, setDisplay] = useState(value);
  const [flash, setFlash] = useState<{ id: number; dir: 'up' | 'down' } | null>(null);
  const previousRef = useRef(value);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const from = previousRef.current;
    const to = value;
    previousRef.current = to;
    if (Number.isFinite(from) && Number.isFinite(to) && from !== to) {
      const dir = to > from ? 'up' : 'down';
      setFlash((current) => ({ id: (current?.id ?? 0) + 1, dir }));
    }
    if (!Number.isFinite(to)) {
      setDisplay(to);
      return;
    }
    const reduced =
      document.documentElement.dataset.motion === 'reduced' ||
      (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (reduced || duration <= 0 || from === to || !Number.isFinite(from)) {
      setDisplay(to);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (to - from) * eased);
      if (progress < 1) frameRef.current = requestAnimationFrame(tick);
      else setDisplay(to);
    };
    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [value, duration]);

  return (
    <span className={cx('num', 'animated-number', className)} aria-label={Number.isFinite(value) ? format(value) : undefined}>
      <span
        key={flash?.id ?? 0}
        className={cx('animated-number__value', flash && `animated-number__value--${flash.dir}`)}
      >
        {Number.isFinite(display) ? format(display) : '—'}
      </span>
    </span>
  );
}

// ── Overlays ────────────────────────────────────────────────────────────────

// Verrou de défilement partagé : plusieurs overlays superposés (feuille + confirmation)
// ne doivent jamais laisser `body { overflow: hidden }` après leur fermeture.
let bodyScrollLocks = 0;
let savedBodyOverflow = '';

function lockBodyScroll(): void {
  if (bodyScrollLocks === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  bodyScrollLocks += 1;
}

function unlockBodyScroll(): void {
  bodyScrollLocks = Math.max(0, bodyScrollLocks - 1);
  if (bodyScrollLocks === 0) {
    document.body.style.overflow = savedBodyOverflow;
  }
}

let overlayBackCounter = 0;
type OverlayHistoryState = { __tlOverlay?: string } | null;

/**
 * Bouton Retour Android / geste de retour : une feuille ou boîte de dialogue
 * ouverte pousse une entrée d'historique et se ferme au lieu de quitter la page.
 */
function useOverlayBackButton(open: boolean, dismissible: boolean, onClose: () => void): void {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!open || !dismissible || typeof window === 'undefined' || typeof window.history?.pushState !== 'function') return;
    const marker = `tl-overlay-${++overlayBackCounter}`;
    try {
      const current = (window.history.state ?? {}) as Record<string, unknown>;
      window.history.pushState({ ...current, __tlOverlay: marker }, '');
    } catch {
      return;
    }
    const handlePop = () => {
      const state = window.history.state as OverlayHistoryState;
      // Un overlay ouvert au-dessus du nôtre conserve son propre marqueur : on ne se ferme pas.
      if (state?.__tlOverlay === marker) return;
      onCloseRef.current();
    };
    window.addEventListener('popstate', handlePop);
    return () => {
      window.removeEventListener('popstate', handlePop);
      const state = window.history.state as OverlayHistoryState;
      if (state?.__tlOverlay === marker) {
        // Fermeture par bouton, Échap ou fond : on retire l'entrée d'historique ajoutée.
        window.history.back();
      }
    };
  }, [open, dismissible]);
}

export function Overlay({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  variant = 'dialog',
  size = 'md',
  dismissible = true,
  headerIcon: HeaderIcon,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  variant?: 'dialog' | 'sheet';
  size?: 'sm' | 'md' | 'lg';
  dismissible?: boolean;
  headerIcon?: LucideIcon;
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const sheetDismissible = variant === 'sheet' && dismissible;
  const dragY = useMotionValue(0);
  const dragRef = useRef({ active: false, pointerId: -1, startY: 0, offsetY: 0, velocityY: 0, lastTime: 0 });
  useOverlayBackButton(open, dismissible, onClose);

  // Entrée d'une feuille : léger glissement depuis le bas (sauf animations réduites).
  useEffect(() => {
    if (!open) return;
    if (variant !== 'sheet') {
      dragY.set(0);
      return;
    }
    dragRef.current.active = false;
    if (typeof document !== 'undefined' && document.documentElement.dataset.motion === 'reduced') {
      dragY.set(0);
      return;
    }
    dragY.set(42);
    const controls = animate(dragY, 0, { duration: 0.3, ease: [0.2, 0, 0, 1] });
    return () => controls.stop();
  }, [open, variant, dragY]);

  // Glissement vers le bas d'une feuille (poignée ou en-tête) pour la fermer.
  const beginSheetDrag = (event: ReactPointerEvent<HTMLElement>) => {
    if (!sheetDismissible || event.button !== 0) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('button, a, input, textarea, select, [role="switch"], [data-no-sheet-drag]')) return;
    dragRef.current = { active: true, pointerId: event.pointerId, startY: event.clientY, offsetY: 0, velocityY: 0, lastTime: performance.now() };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Capture de pointeur indisponible : le glissement reste suivi tant que le doigt reste sur la zone.
    }
  };

  const moveSheetDrag = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;
    const now = performance.now();
    const offset = Math.max(0, event.clientY - drag.startY);
    const elapsed = Math.max(16, now - drag.lastTime);
    drag.velocityY = ((offset - drag.offsetY) / elapsed) * 1000;
    drag.offsetY = offset;
    drag.lastTime = now;
    dragY.set(offset);
  };

  const snapSheetBack = () => {
    if (typeof document !== 'undefined' && document.documentElement.dataset.motion === 'reduced') {
      dragY.set(0);
      return;
    }
    animate(dragY, 0, { type: 'spring', stiffness: 480, damping: 38 });
  };

  const endSheetDrag = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;
    drag.active = false;
    if (!sheetDismissible) return;
    const offsetY = Math.max(0, event.clientY - drag.startY);
    const velocityY = performance.now() - drag.lastTime <= 140 ? drag.velocityY : 0;
    if (shouldDismissSheet({ offsetY, velocityY })) {
      onClose();
      return;
    }
    snapSheetBack();
  };

  const cancelSheetDrag = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;
    drag.active = false;
    snapSheetBack();
  };

  useEffect(() => {
    if (!open) return;
    lockBodyScroll();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && dismissible) onClose();
    };
    window.addEventListener('keydown', handleKey);
    const timer = window.setTimeout(() => {
      const focusable = panelRef.current?.querySelector<HTMLElement>(
        'input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex="0"]',
      );
      focusable?.focus();
    }, 60);
    return () => {
      unlockBodyScroll();
      window.removeEventListener('keydown', handleKey);
      window.clearTimeout(timer);
    };
  }, [open, dismissible, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className="overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div className="overlay__scrim" onClick={() => dismissible && onClose()} aria-hidden />
          <motion.div
            ref={panelRef}
            className={cx('overlay__panel', `overlay__panel--${variant}`, `overlay__panel--${size}`)}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.8 }}
            style={variant === 'sheet' ? { y: dragY } : undefined}
          >
            <div
              className="overlay__grab"
              aria-hidden
              onPointerDown={beginSheetDrag}
              onPointerMove={moveSheetDrag}
              onPointerUp={endSheetDrag}
              onPointerCancel={cancelSheetDrag}
            >
              <span className="overlay__handle" />
            </div>
            <header
              className="overlay__header"
              onPointerDown={beginSheetDrag}
              onPointerMove={moveSheetDrag}
              onPointerUp={endSheetDrag}
              onPointerCancel={cancelSheetDrag}
            >
              <div className="overlay__heading">
                {HeaderIcon ? (
                  <span className="overlay__icon" aria-hidden>
                    <HeaderIcon size={20} />
                  </span>
                ) : null}
                <div>
                  <h2 id={titleId} className="overlay__title">
                    {title}
                  </h2>
                  {description ? <p className="overlay__desc">{description}</p> : null}
                </div>
              </div>
              {dismissible ? <IconButton label="Fermer" icon={X} onClick={onClose} /> : null}
            </header>
            <div className="overlay__content">{children}</div>
            {footer ? <footer className="overlay__footer">{footer}</footer> : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  tone = 'primary',
  onConfirm,
  onCancel,
  children,
}: {
  open: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'primary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
  children?: ReactNode;
}) {
  return (
    <Overlay
      open={open}
      onClose={onCancel}
      title={title}
      variant="dialog"
      size="sm"
      footer={
        <>
          <Button variant="text" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'filled'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {message ? <p className="dialog-message">{message}</p> : null}
      {children}
    </Overlay>
  );
}

export function SnackbarHost() {
  const { toasts, dismissToast } = useUI();
  return createPortal(
    <div className="snackbar-host" aria-live="polite" aria-atomic="false">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const Icon = toast.tone === 'success' ? CheckCircle2 : toast.tone === 'error' ? XCircle : Info;
          return (
            <motion.div
              key={toast.id}
              className={cx('snackbar', `snackbar--${toast.tone}`, toast.leaving && 'is-leaving')}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 480, damping: 36 }}
              role={toast.tone === 'error' ? 'alert' : 'status'}
            >
              <Icon size={18} className="snackbar__icon" aria-hidden />
              <span className="snackbar__text">{toast.message}</span>
              <button type="button" className="snackbar__close" aria-label="Fermer la notification" onClick={() => dismissToast(toast.id)}>
                <X size={16} aria-hidden />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>,
    document.body,
  );
}
