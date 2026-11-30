import React, { useRef } from 'react';

const MARQUEE_ITEMS = [
  'STRENGTH & HYPERTROPHY',
  'CROSSFIT CONDITIONING',
  'MOBILITY & RECOVERY',
  '1-ON-1 COACHING',
  'REAL-TIME FLOOR ACCESS',
];

/**
 * Section 2 — Kinetic Discipline Marquee.
 * Driven by GSAP infinite xPercent: -50 loop in parent container, pausing on hover.
 *
 * @param {{ onHoverChange?: (paused: boolean) => void }} props
 * @returns {JSX.Element}
 */
export function DisciplineMarquee({ onHoverChange }) {
  const trackRef = useRef(null);

  const renderSegment = (prefix, isDuplicate = false) =>
    MARQUEE_ITEMS.map((item) => (
      <span
        key={`${prefix}-${item}`}
        aria-hidden={isDuplicate ? 'true' : undefined}
        className="inline-flex items-center gap-6 shrink-0"
      >
        <span className="font-display text-lg sm:text-xl font-bold uppercase tracking-[0.16em] text-[#F4F4F5]">
          {item}
        </span>
        <span
          aria-hidden="true"
          className="w-2 h-2 rotate-45 bg-[#C8102E] inline-block shrink-0"
        />
      </span>
    ));

  return (
    <section
      aria-label="Training specialties"
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
      className="border-y border-[#27272A] bg-[#141416]/50 py-4 overflow-hidden select-none"
    >
      <div
        ref={trackRef}
        className="marquee-track flex items-center gap-6 pr-6 w-max will-change-transform"
      >
        {renderSegment('a')}
        {renderSegment('b', true)}
      </div>
    </section>
  );
}

export default DisciplineMarquee;
