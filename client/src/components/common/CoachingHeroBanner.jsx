import React, { useRef, useEffect } from 'react';
import { cn } from '../../utils/cn.js';

/**
 * Shared Noir Iron hero banner with lazy-loaded coaching video (`/media/coaching-session.mp4`)
 * and directional `#0B0B0C` vignette mask.
 *
 * - `compact` variant: balanced header banner for Coaching & Trainer Workspaces.
 * - `cinematic` variant: expansive `85vh` Member Workouts showcase with far-left copy block,
 *   matching Dashboard hero height, padding, typography scale, and button proportions.
 *   Pass `title` as a JSX node to enable two-tone Cherry Red word highlighting.
 *
 * @param {{
 *   variant?: 'compact'|'cinematic',
 *   eyebrow: string,
 *   title: string | React.ReactNode,
 *   subtitle: string,
 *   icon?: React.ReactNode,
 *   meta?: React.ReactNode,
 *   actions?: React.ReactNode,
 *   className?: string,
 * }} props
 * @returns {JSX.Element}
 */
export function CoachingHeroBanner({
  variant = 'compact',
  eyebrow,
  title,
  subtitle,
  icon = null,
  meta = null,
  actions = null,
  className = '',
}) {
  const videoRef = useRef(null);
  const isCinematic = variant === 'cinematic';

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

  if (isCinematic) {
    return (
      <section
        className={cn(
          'min-h-[83vh] lg:h-[85vh] w-full rounded-2xl overflow-hidden relative border border-[#27272A] bg-[#141416] flex items-center',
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
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-[60%_25%]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0B0C] from-[28%] via-[#0B0B0C]/75 via-[48%] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/70 via-transparent to-[#0B0B0C]/30"
        />

        {/* Text block — same padding & rhythm as MemberDashboard hero */}
        <div className="relative z-10 w-full px-6 sm:px-8 lg:px-12 py-8">
          <div className="max-w-md flex flex-col justify-center select-none gap-y-1">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#C8102E]">
              {icon}
              {eyebrow}
            </span>
            <h1 className="mt-3 font-display text-5xl sm:text-6xl lg:text-[4.75rem] font-extrabold uppercase tracking-normal leading-[0.94] text-[#F4F4F5]">
              {title}
            </h1>
            <p className="mt-4 font-sans text-base sm:text-lg text-[#A1A1AA] max-w-md leading-relaxed">{subtitle}</p>

            {meta ? <div className="mt-6 flex flex-wrap items-center gap-2.5">{meta}</div> : null}
            {actions ? <div className="mt-8 flex flex-wrap items-center gap-3.5">{actions}</div> : null}
          </div>
        </div>
      </section>
    );
  }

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
          <h1 className="text-2xl sm:text-3xl font-bold font-display uppercase tracking-normal text-[#F4F4F5]">
            {title}
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1 max-w-2xl">{subtitle}</p>
        </div>

        {actions ? (
          <div className="flex items-center gap-3 shrink-0 self-start sm:self-auto">{actions}</div>
        ) : null}
      </div>
    </div>
  );
}

export default CoachingHeroBanner;
