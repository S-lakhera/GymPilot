import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ROUTES } from '../../utils/constants.js';

/**
 * Section 3 — Training Disciplines Editorial (#disciplines).
 * Three alternating 2-column rows with oversized GSAP-parallax watermarks,
 * IntersectionObserver-gated strength video, and lazy-loaded conditioning/mobility imagery.
 *
 * @returns {JSX.Element}
 */
export function DisciplinesEditorial() {
  const strengthVideoRef = useRef(null);

  useEffect(() => {
    const videoEl = strengthVideoRef.current;
    if (!videoEl || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const playPromise = videoEl.play?.();
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch(() => {});
            }
          } else {
            videoEl.pause?.();
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(videoEl);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="disciplines"
      className="scroll-mt-24 py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto space-y-24 sm:space-y-32 overflow-hidden"
    >
      {/* Section Header */}
      <div className="max-w-2xl space-y-3">
        <p className="text-xs tracking-[0.2em] uppercase text-[#C8102E] font-semibold">
          TRAINING DISCIPLINES
        </p>
        <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase leading-[0.95] tracking-normal text-[#F4F4F5]">
          BUILT FOR EVERY DOMAIN ON THE FLOOR
        </h2>
        <p className="text-sm sm:text-base text-[#8A8D93] leading-relaxed">
          Category-isolated membership passes mean athletes only pay for the training environments they push inside.
        </p>
      </div>

      {/* Row 1: Strength & Hypertrophy (Video) */}
      <div className="discipline-row relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <span
          aria-hidden="true"
          className="discipline-watermark hidden lg:block absolute -top-12 -left-6 font-display text-[8rem] font-extrabold uppercase leading-none text-[#141416] select-none pointer-events-none z-0"
        >
          STRENGTH
        </span>

        <div className="lg:col-span-6 relative z-10">
          <div className="aspect-[16/10] rounded-xl border border-[#27272A] bg-[#141416] overflow-hidden relative">
            <video
              ref={strengthVideoRef}
              src="/media/discipline-strength.mp4"
              muted
              loop
              playsInline
              preload="none"
              className="w-full h-full object-cover scale-[1.06] origin-top-left"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/60 via-transparent to-transparent pointer-events-none" />
          </div>
        </div>

        <div className="lg:col-span-6 relative z-10 space-y-5 lg:pl-6">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#141416] border border-[#27272A] text-xs font-semibold uppercase tracking-wider text-[#C8102E]">
            01 / Strength &amp; Hypertrophy
          </span>
          <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase text-[#F4F4F5] leading-[0.98]">
            CALIBRATED IRON. PROGRESSIVE OVERLOAD.
          </h3>
          <p className="text-sm sm:text-base text-[#8A8D93] leading-relaxed">
            Competition racks, calibrated plates, and structured multi-day splits assigned directly by your coach with live set, rep, and rest tracking.
          </p>
          <Link
            to={ROUTES.PLANS}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#F4F4F5] hover:text-[#C8102E] transition-colors group"
          >
            <span>View Strength Passes</span>
            <ArrowRight className="w-4 h-4 text-[#C8102E] group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Row 2: CrossFit & Conditioning (WebP with Parallax) */}
      <div className="discipline-row relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <span
          aria-hidden="true"
          className="discipline-watermark hidden lg:block absolute -top-12 right-0 font-display text-[8rem] font-extrabold uppercase leading-none text-[#141416] select-none pointer-events-none z-0"
        >
          ENDURANCE
        </span>

        <div className="lg:col-span-6 lg:order-2 relative z-10">
          <div className="aspect-[4/5] max-h-[520px] mx-auto w-full rounded-xl border border-[#27272A] bg-[#141416] overflow-hidden relative">
            <img
              src="/media/discipline-conditioning.webp"
              alt="CrossFit and high-intensity conditioning zone"
              loading="lazy"
              className="discipline-parallax w-full h-[116%] -mt-[8%] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/65 via-transparent to-transparent pointer-events-none" />
          </div>
        </div>

        <div className="lg:col-span-6 lg:order-1 relative z-10 space-y-5 lg:pr-6">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#141416] border border-[#27272A] text-xs font-semibold uppercase tracking-wider text-[#C8102E]">
            02 / CrossFit &amp; Conditioning
          </span>
          <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase text-[#F4F4F5] leading-[0.98]">
            HIGH-OUTPUT ENGINE WORK. ZERO DOWNTIME.
          </h3>
          <p className="text-sm sm:text-base text-[#8A8D93] leading-relaxed">
            Turf lanes, functional rigs, and metabolic conditioning blocks backed by express floor check-ins and 16-week attendance streak tracking.
          </p>
          <Link
            to={ROUTES.PLANS}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#F4F4F5] hover:text-[#C8102E] transition-colors group"
          >
            <span>Explore Conditioning Tiers</span>
            <ArrowRight className="w-4 h-4 text-[#C8102E] group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Row 3: Mobility & Recovery (WebP) */}
      <div className="discipline-row relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <span
          aria-hidden="true"
          className="discipline-watermark hidden lg:block absolute -top-12 -left-6 font-display text-[8rem] font-extrabold uppercase leading-none text-[#141416] select-none pointer-events-none z-0"
        >
          MOBILITY
        </span>

        <div className="lg:col-span-6 relative z-10">
          <div className="aspect-[4/5] max-h-[520px] mx-auto w-full rounded-xl border border-[#27272A] bg-[#141416] overflow-hidden relative">
            <img
              src="/media/discipline-mobility.webp"
              alt="Mobility and active athletic recovery space"
              loading="lazy"
              className="discipline-parallax w-full h-[116%] -mt-[8%] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/65 via-transparent to-transparent pointer-events-none" />
          </div>
        </div>

        <div className="lg:col-span-6 relative z-10 space-y-5 lg:pl-6">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#141416] border border-[#27272A] text-xs font-semibold uppercase tracking-wider text-[#C8102E]">
            03 / Mobility &amp; Recovery
          </span>
          <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase text-[#F4F4F5] leading-[0.98]">
            LONGEVITY BUILT INTO EVERY CYCLE.
          </h3>
          <p className="text-sm sm:text-base text-[#8A8D93] leading-relaxed">
            Guided mobility flows, joint decompression, and recovery protocols that pair concurrently alongside active strength or conditioning passes.
          </p>
          <Link
            to={ROUTES.PLANS}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#F4F4F5] hover:text-[#C8102E] transition-colors group"
          >
            <span>Browse Recovery Access</span>
            <ArrowRight className="w-4 h-4 text-[#C8102E] group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default DisciplinesEditorial;
