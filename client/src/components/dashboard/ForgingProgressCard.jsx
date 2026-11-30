import React from "react";
import { Flame } from "lucide-react";

const PR_BENCHMARKS = [
  { label: "Deadlift", value: "160kg" },
  { label: "Bench", value: "110kg" },
  { label: "Squat", value: "145kg" },
];

/**
 * Forging Progress / Daily Motivation Bento Card.
 * Displays `/media/motivation-lift.jpg` with dark gradient overlay, condensed display
 * heading, overload coaching tip, and benchmark PR ticker.
 *
 * @returns {JSX.Element}
 */
export function ForgingProgressCard() {
  return (
    <article
      data-testid="forging-progress-card"
      className="h-full min-h-[220px] rounded-xl overflow-hidden border border-[#27272A] bg-[#141416] relative flex flex-col justify-end p-5"
    >
      <img
        src="/media/motivation-lift.jpg"
        alt="Chalked hands gripping a heavy barbell before a lift"
        loading="lazy"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"
      />

      <div className="relative z-10 space-y-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#C8102E]">
            <Flame className="w-3.5 h-3.5" />
            Daily Intensity
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-normal text-[#F4F4F5] leading-[0.95]">
            FORGING PROGRESS
          </h3>
          <p className="font-sans text-xs text-[#F4F4F5]/90 leading-relaxed">
            OVERLOAD: Progress isn’t given, it’s forged rep by rep. Focus on compound lifts today.
          </p>
        </div>

        <div
          aria-label="Personal records benchmark ticker"
          className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10 text-[11px] font-semibold text-[#F4F4F5] tabular-nums"
        >
          {PR_BENCHMARKS.map((pr, idx) => (
            <React.Fragment key={pr.label}>
              <span className="inline-flex items-center gap-1">
                <span className="text-[#8A8D93]">{pr.label}:</span>
                <span className="text-[#F4F4F5]">{pr.value}</span>
              </span>
              {idx < PR_BENCHMARKS.length - 1 && (
                <span aria-hidden="true" className="text-[#C8102E]">
                  |
                </span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </article>
  );
}

export default ForgingProgressCard;
