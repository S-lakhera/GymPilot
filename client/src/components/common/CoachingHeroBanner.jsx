import React, { useRef, useEffect } from 'react';
import { cn } from '../../utils/cn.js';

/**
 * Shared Noir Iron hero banner with right-aligned lazy-loaded coaching video
 * (`/media/coaching-session.mp4`) and left-to-right `#0B0B0C` vignette mask.
 *
 * Respects `prefers-reduced-motion` while guaranteeing smooth playback in standard browsers.
 *
 * @param {{
 *   eyebrow: string,
 *   title: string,
 *   subtitle: string,
 *   icon?: React.ReactNode,
 *   actions?: React.ReactNode,
 *   className?: string,
 * }} props
 * @returns {JSX.Element}
 */
export function CoachingHeroBanner({
  eyebrow,
  title,
  subtitle,
  icon = null,
  actions = null,
  className = '',
}) {
  const videoRef = useRef(null);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    if (typeof videoEl.play === 'function') {
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    }
  }, []);

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl bg-[#141416] border border-[#27272A] p-5 sm:p-7 shadow-lg',
        className
      )}
    >
      <video
        ref={videoRef}
        src="/media/coaching-session.mp4"
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        aria-hidden="true"
        data-testid="coaching-hero-video"
        className="pointer-events-none absolute inset-y-0 right-0 h-full w-full sm:w-3/5 object-cover opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'linear-gradient(90deg, #0B0B0C 35%, rgba(11,11,12,0.35) 100%)',
        }}
      />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#E01536] mb-1.5">
            {icon}
            {eyebrow}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-display uppercase tracking-tight text-[#F4F4F5]">
            {title}
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1 max-w-2xl">{subtitle}</p>
        </div>

        {actions ? <div className="flex items-center gap-3 shrink-0 self-start sm:self-auto">{actions}</div> : null}
      </div>
    </div>
  );
}

export default CoachingHeroBanner;
