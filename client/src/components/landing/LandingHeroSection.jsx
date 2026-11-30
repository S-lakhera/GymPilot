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
    <section className="relative min-h-screen flex items-center overflow-hidden bg-[#0B0B0C] pt-24 pb-16">
      {/* Full-Bleed Background Video (cropped bottom-right watermark via scale + origin-bottom-left) */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        <video
          src="/media/hero-deadlift-clean.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover object-[65%_18%] scale-[1.05] origin-bottom-left"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0C] via-[#0B0B0C]/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-transparent to-[#0B0B0C]/40" />
      </div>

      {/* Left-Aligned Hero Content */}
      <div className="relative z-10 max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-3 select-none">
          <p className="hero-stagger text-xs tracking-[0.2em] uppercase text-[#C8102E] font-semibold">
            PERFORMANCE CLUB &amp; OPERATING SYSTEM
          </p>

          <h1 className="hero-stagger font-display text-6xl sm:text-7xl lg:text-[5.5rem] font-extrabold uppercase leading-[0.94] tracking-wider text-[#F4F4F5]">
            FORGE STRENGTH.{' '}
            <span className="text-[#C8102E]">MASTER</span> YOUR TRAINING.
          </h1>

          <p className="hero-stagger text-[#8A8D93] text-base sm:text-lg leading-relaxed max-w-xl">
            Precision membership passes, live floor check-ins, 1-on-1 coaching, and structured workout splits built for serious athletes.
          </p>

          <div className="hero-stagger flex flex-wrap items-center gap-3.5 pt-2">
            {isAuthenticated ? (
              <Link
                to={ROUTES.DASHBOARD}
                className="inline-flex items-center gap-2 bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold text-sm px-6 py-3.5 rounded-lg transition-colors shadow-[0_0_24px_rgba(200,16,46,0.28)]"
              >
                <span>Open {formattedRole} Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <a
                  href="#memberships"
                  className="inline-flex items-center gap-2 bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold text-sm px-6 py-3.5 rounded-lg transition-colors shadow-[0_0_24px_rgba(200,16,46,0.28)]"
                >
                  <span>Explore Memberships</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <Link
                  to={ROUTES.LOGIN}
                  className="inline-flex items-center gap-2 bg-[#141416]/85 border border-[#27272A] hover:border-[#8A8D93] text-[#F4F4F5] font-semibold text-sm px-6 py-3.5 rounded-lg transition-colors backdrop-blur-sm"
                >
                  Member Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Subtle Scroll Cue */}
      <a
        href="#disciplines"
        aria-label="Scroll to training disciplines"
        className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full border border-[#27272A] bg-[#141416]/70 text-[#8A8D93] hover:text-[#F4F4F5] hover:border-[#C8102E] transition-colors absolute bottom-6 left-1/2 -translate-x-1/2 z-10 animate-bounce"
      >
        <ChevronDown className="w-4 h-4" />
      </a>
    </section>
  );
}

export default LandingHeroSection;
