import React, { useState, useRef, useEffect } from 'react';
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Ticket,
  ClipboardList,
  User,
  LogOut,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useDynamicIsland } from '../hooks/useDynamicIsland.js';
import { ROUTES } from '../utils/constants.js';
import { cn } from '../utils/cn.js';
import { BrandLogo } from '../components/common/BrandLogo.jsx';
import { PwaInstallButton } from '../components/pwa/PwaInstallButton.jsx';
import { NotificationBell } from '../components/notifications/NotificationBell.jsx';
import { ErrorBoundary } from '../components/ui/ErrorBoundary.jsx';

/**
 * Member navigation items (unified 4-item bar across desktop & mobile PWA).
 * Coaching remains unified inside the Member Workouts workspace.
 */
const MEMBER_NAV_ITEMS = [
  { to: ROUTES.DASHBOARD, icon: LayoutDashboard, label: 'Dashboard' },
  { to: ROUTES.PASSES, icon: Ticket, label: 'Passes' },
  { to: ROUTES.WORKOUTS, icon: ClipboardList, label: 'Workouts' },
  { to: ROUTES.PROFILE, icon: User, label: 'Profile' },
];

/**
 * Member layout shell with Dynamic Island scroll-morphing top bar (desktop/tablet),
 * edge-to-edge sticky glass header (mobile), and fixed bottom tab bar (mobile PWA).
 *
 * @returns {JSX.Element}
 */
export function MemberLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [desktopMenuOpen, setDesktopMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const islandRef = useRef(null);
  const desktopMenuRef = useRef(null);
  const mobileMenuRef = useRef(null);

  const { isContracted, isManualExpanded, expand, contract } = useDynamicIsland({
    islandRef,
    pathname: location.pathname,
  });

  // Close open avatar dropdowns when contracting island or changing route
  useEffect(() => {
    setDesktopMenuOpen(false);
    setMobileMenuOpen(false);
  }, [isContracted, location.pathname]);

  useEffect(() => {
    if (!desktopMenuOpen && !mobileMenuOpen) return undefined;

    const handleOutsideClick = (e) => {
      if (
        desktopMenuOpen &&
        desktopMenuRef.current &&
        !desktopMenuRef.current.contains(e.target)
      ) {
        setDesktopMenuOpen(false);
      }
      if (
        mobileMenuOpen &&
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(e.target)
      ) {
        setMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDesktopMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [desktopMenuOpen, mobileMenuOpen]);

  const handleLogout = async () => {
    setDesktopMenuOpen(false);
    setMobileMenuOpen(false);
    await logout();
    navigate(ROUTES.HOME, { replace: true });
  };

  const displayName = user?.firstName
    ? `${user.firstName}${user?.lastName ? ` ${user.lastName[0]}.` : ''}`
    : 'Member';

  const renderAvatarMenu = () => (
    <div
      role="menu"
      className="absolute right-0 mt-2 w-52 rounded-xl bg-[#141416] border border-[#27272A] shadow-2xl py-1.5 z-50 animate-fade-in"
    >
      <div className="px-3.5 py-2 border-b border-[#27272A] text-xs">
        <p className="font-semibold text-[#F4F4F5] truncate">{displayName}</p>
        <p className="text-[11px] text-[#8A8D93] uppercase tracking-wider">Member Portal</p>
      </div>
      <Link
        to={ROUTES.PROFILE}
        role="menuitem"
        onClick={() => {
          setDesktopMenuOpen(false);
          setMobileMenuOpen(false);
        }}
        className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#F4F4F5] hover:bg-[#1E1E22] transition-colors"
      >
        <ShieldCheck className="w-4 h-4 text-[#C8102E]" />
        <span>Profile &amp; Security</span>
      </Link>
      <div className="my-1 border-t border-[#27272A]" />
      <button
        type="button"
        role="menuitem"
        onClick={handleLogout}
        className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-rose-400 hover:bg-rose-950/30 transition-colors text-left"
      >
        <LogOut className="w-4 h-4" />
        <span>Sign Out</span>
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F4F4F5] flex flex-col font-sans">
      {/* Desktop & Tablet Dynamic Island Floating Pill (md+) */}
      <header
        ref={islandRef}
        data-testid="member-dynamic-island"
        className={cn(
          'hidden md:flex fixed top-4 left-1/2 -translate-x-1/2 z-50 items-center transition-colors duration-[600ms]',
          isContracted
            ? 'w-auto h-11 px-5 rounded-full bg-[#0B0B0C]/92 backdrop-blur-xl border border-[#27272A] hover:border-[#C8102E]/70 shadow-[0_10px_30px_rgba(0,0,0,0.75)] cursor-pointer justify-center'
            : cn(
                'w-[92%] max-w-[1440px] h-16 px-6 rounded-full justify-between backdrop-blur-md border',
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
            {/* Brand Logo */}
            <Link
              to={ROUTES.HOME}
              className="island-nav-item inline-flex items-center whitespace-nowrap shrink-0 group focus:outline-none"
            >
              <BrandLogo size="md" />
            </Link>

            {/* 4 Core Nav Links */}
            <nav aria-label="Member navigation" className="island-nav-item flex items-center gap-1 whitespace-nowrap shrink-0">
              {MEMBER_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === ROUTES.DASHBOARD}
                    onClick={() => isManualExpanded && contract()}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-[#1E1E22] text-[#F4F4F5] border border-[#27272A] shadow-[inset_0_-2px_0_0_#C8102E]'
                          : 'text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#141416]'
                      )
                    }
                  >
                    <Icon className="w-4 h-4 text-current" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            {/* Right Utility Cluster */}
            <div className="island-nav-item flex items-center gap-2.5 whitespace-nowrap shrink-0">
              <PwaInstallButton compact />
              <NotificationBell />

              {/* User Avatar Pill & Menu */}
              <div ref={desktopMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setDesktopMenuOpen((prev) => !prev)}
                  aria-expanded={desktopMenuOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-[#141416] border border-[#27272A] hover:border-[#3F3F46] transition-colors focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
                >
                  <span className="w-7 h-7 rounded-full bg-[#C8102E]/20 border border-[#C8102E]/40 text-[#F4F4F5] flex items-center justify-center font-bold text-xs uppercase">
                    {user?.firstName?.[0] || 'M'}
                  </span>
                  <span className="text-xs font-medium text-[#F4F4F5]">{displayName}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#8A8D93]" />
                </button>

                {desktopMenuOpen && renderAvatarMenu()}
              </div>
            </div>
          </>
        )}
      </header>

      {/* Mobile Full-Width Sticky Glass Header (< 768px) */}
      <header className="md:hidden sticky top-0 inset-x-0 z-50 w-full bg-[#0B0B0C]/92 backdrop-blur-lg border-b border-[#27272A] pt-[env(safe-area-inset-top)]">
        <div className="px-4 h-14 flex items-center justify-between">
          <Link to={ROUTES.HOME} className="inline-flex items-center">
            <BrandLogo size="sm" />
          </Link>

          <div className="flex items-center gap-2">
            <PwaInstallButton compact />
            <NotificationBell />

            <div ref={mobileMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-haspopup="menu"
                aria-label="Member account menu"
                className="flex items-center gap-1 pl-1 pr-1.5 py-1 rounded-full bg-[#141416] border border-[#27272A] hover:border-[#3F3F46] transition-colors focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
              >
                <span className="w-6 h-6 rounded-full bg-[#C8102E]/20 border border-[#C8102E]/40 text-[#F4F4F5] flex items-center justify-center font-bold text-[11px] uppercase">
                  {user?.firstName?.[0] || 'M'}
                </span>
                <ChevronDown className="w-3 h-3 text-[#8A8D93]" />
              </button>

              {mobileMenuOpen && renderAvatarMenu()}
            </div>
          </div>
        </div>
      </header>

      {/* Page Content */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 md:pt-24 pb-24 md:pb-8">
        <ErrorBoundary variant="content" key={location.pathname}>
          {children || <Outlet />}
        </ErrorBoundary>
      </main>

      {/* Mobile PWA Bottom Tab Bar (< 768px) */}
      <nav
        aria-label="Mobile member navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0B0B0C]/95 backdrop-blur-lg border-t border-[#27272A] z-50 safe-area-bottom"
      >
        <div className="flex items-center justify-around h-16">
          {MEMBER_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === ROUTES.DASHBOARD}
                className={({ isActive }) =>
                  cn(
                    'relative flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors',
                    isActive ? 'text-[#C8102E]' : 'text-[#8A8D93] hover:text-[#F4F4F5]'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute top-0 inset-x-4 h-[2px] bg-[#C8102E] rounded-b-full"
                      />
                    )}
                    <Icon className="w-5 h-5" />
                    <span className="text-[10px] font-semibold">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default MemberLayout;
