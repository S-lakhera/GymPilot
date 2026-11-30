import React from 'react';

const PLATFORM_METRICS = [
  {
    prefix: '',
    target: 3,
    suffix: '',
    fallback: '3',
    label: 'Specialized Role Portals',
  },
  {
    prefix: '',
    target: 100,
    suffix: '%',
    fallback: '100%',
    label: 'Real-Time Pass & Queue Sync',
  },
  {
    prefix: '',
    target: 16,
    suffix: '-Week',
    fallback: '16-Week',
    label: 'GitHub-Style Activity Heatmap',
  },
  {
    prefix: '< ',
    target: 2,
    suffix: ' Sec',
    fallback: '< 2 Sec',
    label: 'Express Floor Check-In',
  },
];

/**
 * Section 5 — Platform Capabilities Strip.
 * 4-column metric bar animated via GSAP ScrollTrigger count-up in PublicLandingPage.
 *
 * @returns {JSX.Element}
 */
export function PlatformMetricsStrip() {
  return (
    <section
      aria-label="Platform capabilities"
      className="bg-[#141416] border-y border-[#27272A] py-12 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-[1440px] mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8">
        {PLATFORM_METRICS.map((metric) => (
          <div key={metric.label} className="space-y-1.5">
            <div className="font-display text-3xl sm:text-5xl font-extrabold text-[#F4F4F5] tabular-nums tracking-normal">
              <span>{metric.prefix}</span>
              <span
                className="metric-countup text-[#C8102E]"
                data-target={metric.target}
              >
                {metric.target}
              </span>
              <span>{metric.suffix}</span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-[#8A8D93]">
              {metric.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default PlatformMetricsStrip;
