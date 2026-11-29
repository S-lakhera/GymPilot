import React, { useRef, useLayoutEffect, useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Dumbbell, ArrowRight, Activity } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { ROUTES } from '../utils/constants.js';
import { cn } from '../utils/cn.js';
import { PwaInstallButton } from '../components/pwa/PwaInstallButton.jsx';
import { createMotionContext } from '../utils/gsapConfig.js';

/**
 * Public layout shell for landing, plans catalog, and guest views.
 * Features a 3-zone floating glass header with GSAP ScrollTrigger depth transition
 * and a 4-column Noir Iron athletic footer.
 *
 * @returns {JSX.Element}
 */
export function PublicLayout({ children }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const layoutRef = useRef(null);
  const [isScrolled, setIsScrolled] = useState(false);

  useLayoutEffect(() => {
    const cleanup = createMotionContext((_gsap, ScrollTrigger) => {
      ScrollTrigger.create({
        start: 80,
        end: 'max',
        onEnter: () => setIsScrolled(true),
        onLeaveBack: () => setIsScrolled(false),
      });
    }, layoutRef);

    return cleanup;
  }, []);

  return (
    <div ref={layoutRef} className="min-h-screen bg-[#0B0B0C] text-[#F4F4F5] flex flex-col font-sans">
      {/* 3-Zone Floating Glass Header */}
      <header className="fixed top-4 inset-x-0 z-50 px-4 sm:px-6 pointer-events-none">
        <div
          className={cn(
            'max-w-7xl mx-auto h-16 rounded-2xl px-4 sm:px-6 flex items-center justify-between border backdrop-blur-md transition-all duration-300 pointer-events-auto',
            isScrolled
              ? 'bg-[#0B0B0C]/92 border-[#27272A] shadow-[0_12px_32px_rgba(0,0,0,0.65)]'
              : 'bg-[#0B0B0C]/65 border-[#27272A]/80'
          )}
        >
          {/* Left: Brand Emblem */}
          <Link to={ROUTES.HOME} className="flex items-center gap-2.5 group focus:outline-none">
            <div className="w-9 h-9 rounded-xl bg-[#C8102E]/15 border border-[#C8102E]/35 flex items-center justify-center group-hover:bg-[#C8102E]/25 transition-colors">
              <Dumbbell className="w-5 h-5 text-[#C8102E]" />
            </div>
            <span className="font-display font-bold text-xl tracking-wider text-[#F4F4F5] uppercase">
              GYM<span className="text-[#C8102E]">PILOT</span>
            </span>
          </Link>

          {/* Center: 3 Anchor Links on Desktop */}
          <nav aria-label="Primary sections" className="hidden md:flex items-center gap-8">
            <a
              href="/#disciplines"
              className="text-sm font-medium text-[#8A8D93] hover:text-[#F4F4F5] transition-colors"
            >
              Disciplines
            </a>
            <a
              href="/#memberships"
              className="text-sm font-medium text-[#8A8D93] hover:text-[#F4F4F5] transition-colors"
            >
              Memberships
            </a>
            <a
              href="/#workspaces"
              className="text-sm font-medium text-[#8A8D93] hover:text-[#F4F4F5] transition-colors"
            >
              Workspaces
            </a>
          </nav>

          {/* Right: PWA Install + Auth / Dashboard CTAs */}
          <nav aria-label="Account actions" className="flex items-center gap-2.5 sm:gap-3">
            <PwaInstallButton compact />
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => navigate(ROUTES.DASHBOARD)}
                className="inline-flex items-center gap-1.5 bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold text-xs sm:text-sm px-4 py-2 rounded-lg transition-colors shadow-[0_0_20px_rgba(200,16,46,0.25)]"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <Link
                  to={ROUTES.LOGIN}
                  className="text-xs sm:text-sm font-medium text-[#F4F4F5] hover:text-[#C8102E] px-2.5 py-2 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to={ROUTES.REGISTER}
                  className="bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold text-xs sm:text-sm px-4 py-2 rounded-lg transition-colors shadow-[0_0_20px_rgba(200,16,46,0.25)]"
                >
                  Join Now
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Page Content */}
      <main className="flex-1">
        {children || <Outlet />}
      </main>

      {/* 4-Column Noir Iron Athletic Footer */}
      <footer className="bg-[#0B0B0C] border-t border-[#27272A] pt-16 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#27272A]">
            {/* Col 1: Brand & PWA */}
            <div className="space-y-4">
              <Link to={ROUTES.HOME} className="inline-flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#C8102E]/15 border border-[#C8102E]/35 flex items-center justify-center">
                  <Dumbbell className="w-4 h-4 text-[#C8102E]" />
                </div>
                <span className="font-display font-bold text-lg tracking-wider text-[#F4F4F5] uppercase">
                  GYM<span className="text-[#C8102E]">PILOT</span>
                </span>
              </Link>
              <p className="text-xs text-[#8A8D93] leading-relaxed max-w-xs">
                Performance club operating system built for high-output athletes, coaches, and modern gym operators.
              </p>
              <div className="pt-1">
                <PwaInstallButton />
              </div>
            </div>

            {/* Col 2: Navigation */}
            <div className="space-y-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#F4F4F5]">
                Navigation
              </h3>
              <ul className="space-y-2 text-xs text-[#8A8D93]">
                <li>
                  <Link to={ROUTES.HOME} className="hover:text-[#F4F4F5] transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.PLANS} className="hover:text-[#F4F4F5] transition-colors">
                    Membership Plans
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.LOGIN} className="hover:text-[#F4F4F5] transition-colors">
                    Member Login
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.REGISTER} className="hover:text-[#F4F4F5] transition-colors">
                    Create Account
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3: Training Domains */}
            <div className="space-y-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#F4F4F5]">
                Training Domains
              </h3>
              <ul className="space-y-2 text-xs text-[#8A8D93]">
                <li>
                  <a href="/#disciplines" className="hover:text-[#F4F4F5] transition-colors">
                    Strength &amp; Power
                  </a>
                </li>
                <li>
                  <a href="/#disciplines" className="hover:text-[#F4F4F5] transition-colors">
                    CrossFit &amp; HIIT
                  </a>
                </li>
                <li>
                  <a href="/#disciplines" className="hover:text-[#F4F4F5] transition-colors">
                    Yoga &amp; Mobility
                  </a>
                </li>
                <li>
                  <a href="/#workspaces" className="hover:text-[#F4F4F5] transition-colors">
                    Personal Coaching
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 4: Club Hours & System */}
            <div className="space-y-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#F4F4F5]">
                Club Hours &amp; System
              </h3>
              <div className="space-y-2 text-xs text-[#8A8D93] tabular-nums">
                <p>Mon – Sat: 05:00 AM – 11:00 PM IST</p>
                <p>Sun: 06:00 AM – 09:00 PM IST</p>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#141416] border border-[#27272A] text-xs text-emerald-400">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                <Activity className="w-3.5 h-3.5" />
                <span className="font-medium">All Systems Operational</span>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8A8D93]">
            <p>&copy; {new Date().getFullYear()} GymPilot. All rights reserved.</p>
            <p>React 18 • Node.js &amp; Express • MySQL 8 Architecture</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default PublicLayout;
