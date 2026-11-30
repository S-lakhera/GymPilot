import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { ROUTES } from '../../utils/constants.js';

/**
 * Section 1 — Full-Viewport Cinematic Hero with deadlift video backdrop,
 * dual Noir Iron contrast vignettes, and GSAP stagger targets.
 *
 * @param {{ isAuthenticated: boolean, role?: string }} props
 * @returns {JSX.Element}
 */
export function LandingHeroSection({ isAuthenticated, role }) {
  const formattedRole = role ? role.charAt(0).toUpperCase() + role.slice(1) : '';

  return (
    <div className="bg-[#0B0B0C] w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-3 md:pt-24 pb-6">
      <section className="min-h-[83vh] lg:h-[85vh] w-full rounded-2xl overflow-hidden relative border border-[#27272A] bg-[#0B0B0C] flex items-center">
        {/* Background Video — object-[center_20%] keeps deadlift torso centred, hides bottom-right watermark */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
          <video
            src="/media/hero-deadlift-clean.mp4"
            autoPlay
            muted
            loop
            playsInline
            preload="none"
            className="w-full h-full object-cover object-[center_20%]"
          />
          {/* Mobile (<768px) Scrim: protects full-width headline & red eyebrow against bright upper-center portrait crop */}
          <div className="md:hidden absolute inset-0 bg-gradient-to-r from-[#0B0B0C]/90 via-[#0B0B0C]/65 to-[#0B0B0C]/30" />
          <div className="md:hidden absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/45 to-[#0B0B0C]/25" />

          {/* Desktop (>=768px) Scrim: preserved untouched */}
          <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#0B0B0C] from-[28%] via-[#0B0B0C]/50 via-[38%] to-transparent" />
          <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-transparent to-[#0B0B0C]/10" />
        </div>

        {/* Left-Aligned Hero Content — identical padding & rhythm to MemberDashboard */}
        <div className="relative z-20 w-full px-6 sm:px-8 lg:px-12 py-8">
          <div className="max-w-md flex flex-col justify-center select-none gap-y-1">
            <p className="hero-stagger text-xs font-semibold uppercase tracking-widest text-[#C8102E]">
              PERFORMANCE CLUB &amp; OPERATING SYSTEM
            </p>

            <h1 className="hero-stagger mt-3 font-display text-5xl sm:text-6xl lg:text-[4.75rem] font-extrabold uppercase leading-[0.94] tracking-normal text-[#F4F4F5]">
              FORGE STRENGTH.{' '}
              <span className="text-[#C8102E]">MASTER</span>
              <br />YOUR TRAINING.
            </h1>

            <p className="hero-stagger mt-4 font-sans text-base sm:text-lg text-[#A1A1AA] max-w-md leading-relaxed">
              Precision membership passes, live floor check-ins, 1-on-1 coaching, and structured workout splits built for serious athletes.
            </p>

            <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3.5">
              {isAuthenticated ? (
                <Link
                  to={ROUTES.DASHBOARD}
                  className="inline-flex items-center gap-2 bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold text-sm px-6 py-3 rounded-xl transition-colors shadow-[0_0_20px_rgba(200,16,46,0.35)]"
                >
                  <span>Open {formattedRole} Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <a
                    href="#memberships"
                    className="inline-flex items-center gap-2 bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold text-sm px-6 py-3 rounded-xl transition-colors shadow-[0_0_20px_rgba(200,16,46,0.35)]"
                  >
                    <span>Explore Memberships</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <Link
                    to={ROUTES.LOGIN}
                    className="inline-flex items-center gap-2 bg-[#1E1E22]/90 border border-[#27272A] hover:border-[#8A8D93] text-[#F4F4F5] font-semibold text-sm px-5 py-3 rounded-xl transition-colors backdrop-blur-sm"
                  >
                    Member Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Scroll Cue */}
        <a
          href="#disciplines"
          aria-label="Scroll to training disciplines"
          className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full border border-[#27272A] bg-[#141416]/70 text-[#8A8D93] hover:text-[#F4F4F5] hover:border-[#C8102E] transition-colors absolute bottom-6 left-1/2 -translate-x-1/2 z-10 animate-bounce"
        >
          <ChevronDown className="w-4 h-4" />
        </a>
      </section>
    </div>
  );
}

export default LandingHeroSection;
