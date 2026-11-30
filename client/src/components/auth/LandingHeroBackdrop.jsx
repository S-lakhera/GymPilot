import React from 'react';

/**
 * Lightweight, non-interactive hero backdrop rendered behind the /login and /register
 * floating glass modals without duplicate headings, links, or background API fetches.
 *
 * @returns {JSX.Element}
 */
export function LandingHeroBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-[#0B0B0C] pointer-events-none select-none"
    >
      <div className="absolute inset-0 opacity-45 blur-sm">
        <video
          src="/media/hero-deadlift-clean.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover scale-[1.06] origin-top-left"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0C] via-[#0B0B0C]/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-transparent to-[#0B0B0C]/45" />
      </div>

      {/* Subtle decorative hero framing */}
      <div className="relative z-10 max-w-7xl mx-auto h-full flex items-center px-6 sm:px-10 opacity-30 blur-[2px]">
        <div className="max-w-2xl space-y-4">
          <div className="text-xs tracking-[0.2em] uppercase text-[#C8102E] font-semibold">
            PERFORMANCE CLUB &amp; OPERATING SYSTEM
          </div>
          <div className="font-display text-6xl sm:text-7xl lg:text-[5.5rem] font-extrabold uppercase leading-[0.94] tracking-normal text-[#F4F4F5]">
            FORGE STRENGTH. MASTER YOUR TRAINING.
          </div>
        </div>
      </div>
    </div>
  );
}

export default LandingHeroBackdrop;
