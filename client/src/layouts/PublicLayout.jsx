import React, { useRef } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, Activity } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useDynamicIsland } from '../hooks/useDynamicIsland.js';
import { ROUTES } from '../utils/constants.js';
import { cn } from '../utils/cn.js';
import { BrandLogo } from '../components/common/BrandLogo.jsx';
import { PwaInstallButton } from '../components/pwa/PwaInstallButton.jsx';
import { UserProfilePill } from '../components/common/UserProfilePill.jsx';

const PUBLIC_SECTIONS = [
  { href: '/#disciplines', label: 'Disciplines' },
  { href: '/#workspaces', label: 'Workspaces' },
  { href: '/#memberships', label: 'Memberships' },
];

/**
 * Public layout shell for landing, plans catalog, and guest views.
 * Desktop (`md+`): Scroll-morphing Dynamic Island centered floating pill.
 * Mobile (`<768px`): Full-width sticky edge-to-edge glass header with compact download icon and profile pill / auth CTAs.
 *
 * @returns {JSX.Element}
 */
export function PublicLayout({ children }) {
  const { isAuthenticated, user, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const islandRef = useRef(null);

  const { isContracted, isManualExpanded, expand, contract } = useDynamicIsland({
    islandRef,
    pathname: location.pathname,
  });

  const handleLogout = async () => {
    await logout?.();
    navigate(ROUTES.HOME, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F4F4F5] flex flex-col font-sans">
      {/* Desktop & Tablet Dynamic Island Floating Pill (md+) */}
      <header
        ref={islandRef}
        data-testid="public-dynamic-island"
        className={cn(
          'hidden md:flex fixed top-4 left-1/2 -translate-x-1/2 z-50 items-center transition-colors duration-[600ms]',
          isContracted
            ? 'w-auto h-11 px-5 rounded-full bg-[#0B0B0C]/92 backdrop-blur-xl border border-[#27272A] hover:border-[#C8102E]/70 shadow-[0_10px_30px_rgba(0,0,0,0.75)] cursor-pointer justify-center'
            : cn(
                'w-[92%] max-w-[1440px] h-16 px-4 lg:px-6 rounded-full justify-between backdrop-blur-md border',
                isManualExpanded
                  ? 'bg-[#0B0B0C]/92 backdrop-blur-xl border-[#C8102E]/40 shadow-[0_12px_36px_rgba(0,0,0,0.75)]'
                  : 'bg-[#0B0B0C]/80 border-[#27272A] shadow-[0_8px_32px_rgba(0,0,0,0.5)]'
              )
        )}
      >
        {isContracted ? (
          <button
            type="button"
            onClick={expand}
            aria-expanded={false}
            aria-label="Expand navigation"
            className="flex items-center gap-3 h-full whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] rounded-full px-1 cursor-pointer"
          >
            <BrandLogo size="sm" />
            <span aria-hidden="true" className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C8102E] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C8102E]" />
            </span>
          </button>
        ) : (
          <>
            {/* Left: Brand Emblem */}
            <Link
              to={ROUTES.HOME}
              className="island-nav-item inline-flex items-center whitespace-nowrap shrink-0 group focus:outline-none"
            >
              <BrandLogo size="md" />
            </Link>

            {/* Center: 3 Anchor Links */}
            <nav aria-label="Primary sections" className="island-nav-item flex items-center gap-4 lg:gap-8 whitespace-nowrap shrink-0">
              {PUBLIC_SECTIONS.map((sec) => (
                <a
                  key={sec.href}
                  href={sec.href}
                  onClick={() => isManualExpanded && contract()}
                  className="text-xs lg:text-sm font-medium text-[#8A8D93] hover:text-[#F4F4F5] transition-colors"
                >
                  {sec.label}
                </a>
              ))}
            </nav>

            {/* Right: PWA Install (guests only) + Profile Pill & Auth / Dashboard CTAs */}
            <nav aria-label="Account actions" className="island-nav-item flex items-center gap-2 lg:gap-3 whitespace-nowrap shrink-0">
              {isAuthenticated ? (
                <>
                  <UserProfilePill
                    user={user}
                    role={role || user?.role}
                    onLogout={handleLogout}
                    nameClassName="hidden lg:inline"
                    showInstallItem
                    closeSignal={isContracted}
                  />
                  <button
                    type="button"
                    onClick={() => navigate(ROUTES.DASHBOARD)}
                    className="inline-flex items-center gap-1.5 bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold text-xs lg:text-sm px-3 lg:px-4 py-1.5 lg:py-2 rounded-full transition-colors shadow-[0_0_20px_rgba(200,16,46,0.25)]"
                  >
                    <span>Dashboard</span>
                    <ArrowRight className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                  </button>
                </>
              ) : (
                <>
                  <PwaInstallButton compact />
                  <Link
                    to={ROUTES.LOGIN}
                    className="text-xs lg:text-sm font-medium text-[#F4F4F5] hover:text-[#C8102E] px-2 lg:px-2.5 py-1.5 lg:py-2 transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    to={ROUTES.REGISTER}
                    className="bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold text-xs lg:text-sm px-3 lg:px-4 py-1.5 lg:py-2 rounded-full transition-colors shadow-[0_0_20px_rgba(200,16,46,0.25)]"
                  >
                    Join Now
                  </Link>
                </>
              )}
            </nav>
          </>
        )}
      </header>

      {/* Mobile Full-Width Sticky Glass Header (< 768px) */}
      <header
        data-testid="public-mobile-header"
        className="md:hidden sticky top-0 inset-x-0 z-50 w-full bg-[#0B0B0C]/92 backdrop-blur-lg border-b border-[#27272A] pt-[env(safe-area-inset-top)]"
      >
        <div className="px-4 h-14 flex items-center justify-between gap-2">
          <Link to={ROUTES.HOME} className="inline-flex items-center shrink-0">
            <BrandLogo size="sm" />
          </Link>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <UserProfilePill
                  user={user}
                  role={role || user?.role}
                  onLogout={handleLogout}
                  firstNameOnly
                  compact
                  showInstallItem
                  ariaLabel="Account menu"
                />
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.DASHBOARD)}
                  className="inline-flex items-center gap-1 bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold text-xs px-3 py-1.5 rounded-full transition-colors shadow-[0_0_16px_rgba(200,16,46,0.25)] whitespace-nowrap"
                >
                  <span>Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <>
                <PwaInstallButton compact />
                <Link
                  to={ROUTES.LOGIN}
                  className="text-xs font-medium text-[#F4F4F5] hover:text-[#C8102E] px-2 py-1.5 transition-colors whitespace-nowrap"
                >
                  Sign In
                </Link>
                <Link
                  to={ROUTES.REGISTER}
                  className="bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
                >
                  Join
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Page Content */}
      <main className="flex-1">
        {children || <Outlet />}
      </main>

      {/* 4-Column Noir Iron Athletic Footer */}
      <footer className="bg-[#0B0B0C] border-t border-[#27272A] pt-16 pb-10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#27272A]">
            {/* Col 1: Brand & PWA */}
            <div className="space-y-4">
              <Link to={ROUTES.HOME} className="inline-flex items-center">
                <BrandLogo size="sm" />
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
              <h3 className="font-display text-sm font-bold uppercase tracking-normal text-[#F4F4F5]">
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
              <h3 className="font-display text-sm font-bold uppercase tracking-normal text-[#F4F4F5]">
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
              <h3 className="font-display text-sm font-bold uppercase tracking-normal text-[#F4F4F5]">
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
            <p>&copy; {new Date().getFullYear()} GymForge. All rights reserved.</p>
            <p>React 18 • Node.js &amp; Express • MySQL 8 Architecture</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default PublicLayout;
