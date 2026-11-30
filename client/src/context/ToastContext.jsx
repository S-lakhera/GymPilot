import React, { createContext, useState, useCallback, useMemo, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  WifiOff,
  Activity,
  X,
} from 'lucide-react';

/**
 * @typedef {'success'|'warning'|'danger'|'error'|'info'} ToastType
 */

/**
 * @typedef {Object} Toast
 * @property {string} id - Unique identifier
 * @property {'success'|'warning'|'danger'|'info'} type - Normalized semantic variant
 * @property {string} [eyebrow] - Optional uppercase micro-eyebrow label
 * @property {string} message - Primary message
 * @property {string} [description] - Optional secondary detail text
 * @property {boolean} [offline] - Optional flag to display WifiOff icon for offline alerts
 * @property {number} duration - Auto-dismiss duration in milliseconds (0 = sticky)
 */

export const ToastContext = createContext(null);

let toastIdCounter = 0;

const DEFAULT_DURATION = 4200;
const MAX_VISIBLE_TOASTS = 3;

const TOAST_VARIANTS = {
  success: {
    icon: CheckCircle2,
    defaultEyebrow: 'VERIFIED',
    borderLeftClass: 'border-l-emerald-500/45',
    badgeClass: 'border-emerald-500/30',
    iconClass: 'text-emerald-400',
    eyebrowClass: 'text-emerald-400',
    progressClass: 'bg-emerald-400/75',
    glow: 'radial-gradient(circle at top left, rgba(16,185,129,0.10), transparent 60%)',
  },
  danger: {
    icon: XCircle,
    defaultEyebrow: 'ACTION FAILED',
    borderLeftClass: 'border-l-[#C8102E]/70',
    badgeClass: 'border-[#C8102E]/50',
    iconClass: 'text-[#E11D48]',
    eyebrowClass: 'text-[#E11D48]',
    progressClass: 'bg-[#E11D48]/80',
    glow: 'radial-gradient(circle at top left, rgba(200,16,46,0.14), transparent 60%)',
  },
  warning: {
    icon: AlertTriangle,
    defaultEyebrow: 'ALERT',
    borderLeftClass: 'border-l-amber-500/45',
    badgeClass: 'border-amber-500/30',
    iconClass: 'text-amber-400',
    eyebrowClass: 'text-amber-400',
    progressClass: 'bg-amber-400/75',
    glow: 'radial-gradient(circle at top left, rgba(245,158,11,0.10), transparent 60%)',
  },
  info: {
    icon: Activity,
    defaultEyebrow: 'SYSTEM',
    borderLeftClass: 'border-l-[#71717A]/50',
    badgeClass: 'border-[#27272A]',
    iconClass: 'text-[#F4F4F5]',
    eyebrowClass: 'text-[#A1A1AA]',
    progressClass: 'bg-[#F4F4F5]/45',
    glow: 'radial-gradient(circle at top left, rgba(244,244,245,0.06), transparent 60%)',
  },
};

function normalizeToastType(type) {
  if (type === 'error') return 'danger';
  return TOAST_VARIANTS[type] ? type : 'info';
}

function normalizeToastInput(input, maybeTypeOrOptions) {
  if (typeof input === 'string') {
    const extra =
      typeof maybeTypeOrOptions === 'string'
        ? { type: maybeTypeOrOptions }
        : maybeTypeOrOptions || {};
    return {
      type: normalizeToastType(extra.type),
      eyebrow: extra.eyebrow || extra.title || undefined,
      message: input,
      description: extra.description || undefined,
      offline: Boolean(extra.offline),
      duration: extra.duration ?? DEFAULT_DURATION,
    };
  }

  const opts = input || {};
  return {
    type: normalizeToastType(opts.type),
    eyebrow: opts.eyebrow || opts.title || undefined,
    message: opts.message || '',
    description: opts.description || undefined,
    offline: Boolean(opts.offline),
    duration: opts.duration ?? DEFAULT_DURATION,
  };
}

/**
 * Individual Noir Iron obsidian-glass toast card with pause-on-hover countdown
 * and unobtrusive bottom progress bar.
 *
 * @param {{ toast: Toast, onDismiss: (id: string) => void }} props
 * @returns {JSX.Element}
 */
function ToastItem({ toast, onDismiss }) {
  const variant = TOAST_VARIANTS[toast.type] || TOAST_VARIANTS.info;
  const Icon = toast.offline ? WifiOff : variant.icon;
  const isCritical = toast.type === 'danger' || toast.type === 'warning';
  const eyebrowLabel =
    toast.eyebrow || (toast.offline ? 'OFFLINE QUEUE' : variant.defaultEyebrow);

  const [isPaused, setIsPaused] = useState(false);
  const remainingRef = useRef(toast.duration);
  const startedAtRef = useRef(Date.now());

  useEffect(() => {
    if (toast.duration <= 0 || isPaused) {
      return undefined;
    }

    startedAtRef.current = Date.now();
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, remainingRef.current);

    return () => {
      clearTimeout(timer);
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
    };
  }, [toast.id, toast.duration, isPaused, onDismiss]);

  return (
    <div
      role={isCritical ? 'alert' : 'status'}
      aria-live={isCritical ? 'assertive' : 'polite'}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      style={{ backgroundImage: variant.glow }}
      className={`relative overflow-hidden pointer-events-auto bg-[#141416]/95 backdrop-blur-xl border border-[#27272A] border-l-2 ${variant.borderLeftClass} rounded-xl shadow-[0_16px_40px_rgba(0,0,0,0.75)] px-4 py-3.5 w-full sm:min-w-[320px] max-w-[420px] animate-toast-in`}
    >
      <div className="flex items-start gap-3">
        <div
          aria-hidden="true"
          className={`w-8 h-8 rounded-lg bg-[#1E1E22] border ${variant.badgeClass} flex items-center justify-center shrink-0 mt-0.5`}
        >
          <Icon className={`w-4 h-4 ${variant.iconClass}`} strokeWidth={2} />
        </div>

        <div className="flex-1 min-w-0">
          {eyebrowLabel && (
            <p
              className={`font-mono text-[10px] font-semibold uppercase tracking-widest leading-none mb-1 ${variant.eyebrowClass}`}
            >
              {eyebrowLabel}
            </p>
          )}
          <p className="font-sans text-sm font-medium text-[#F4F4F5] leading-snug break-words">
            {toast.message}
          </p>
          {toast.description && (
            <p className="font-sans text-xs text-[#A1A1AA] mt-0.5 leading-relaxed break-words">
              {toast.description}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          className="text-[#71717A] hover:text-[#F4F4F5] transition-colors shrink-0 mt-0.5 p-0.5 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4F4F5] cursor-pointer"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" strokeWidth={2} />
        </button>
      </div>

      {toast.duration > 0 && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[2px] bg-[#27272A]/60 overflow-hidden"
        >
          <div
            className={`h-full w-full animate-toast-progress ${variant.progressClass}`}
            style={{
              animationDuration: `${toast.duration}ms`,
              animationPlayState: isPaused ? 'paused' : 'running',
            }}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Application-wide Toast notification provider.
 * Renders up to 3 concurrent obsidian-glass notifications anchored top-center on mobile
 * (`< 768px`) below the sticky header and bottom-right on desktop (`md+`) clear of navbars.
 *
 * @param {{ children: React.ReactNode }} props
 * @returns {JSX.Element}
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((input, maybeTypeOrOptions) => {
    const normalized = normalizeToastInput(input, maybeTypeOrOptions);
    if (!normalized.message) return null;

    const id = `toast-${++toastIdCounter}`;
    const newToast = { id, ...normalized };
    setToasts((prev) => [...prev, newToast].slice(-MAX_VISIBLE_TOASTS));
    return id;
  }, []);

  const toast = useMemo(
    () => ({
      success: (message, options = {}) => showToast({ ...options, type: 'success', message }),
      error: (message, options = {}) => showToast({ ...options, type: 'danger', message }),
      warning: (message, options = {}) => showToast({ ...options, type: 'warning', message }),
      info: (message, options = {}) => showToast({ ...options, type: 'info', message }),
    }),
    [showToast]
  );

  const value = useMemo(
    () => ({ showToast, dismissToast, toast }),
    [showToast, dismissToast, toast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      {toasts.length > 0 && (
        <div
          data-testid="toast-viewport"
          className="fixed z-[9999] top-16 inset-x-4 md:top-auto md:inset-x-auto md:bottom-6 md:right-6 flex flex-col md:flex-col-reverse items-center md:items-end gap-[10px] pointer-events-none"
        >
          {toasts.map((item) => (
            <ToastItem key={item.id} toast={item} onDismiss={dismissToast} />
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export default ToastProvider;
export { useToast } from '../hooks/useToast.js';
