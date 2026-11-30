import React, { useRef } from 'react';
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Ticket,
  ClipboardList,
  User,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useDynamicIsland } from '../hooks/useDynamicIsland.js';
import { ROUTES } from '../utils/constants.js';
import { cn } from '../utils/cn.js';
import { BrandLogo } from '../components/common/BrandLogo.jsx';
import { PwaInstallButton } from '../components/pwa/PwaInstallButton.jsx';
import { NotificationBell } from '../components/notifications/NotificationBell.jsx';
import { UserProfilePill } from '../components/common/UserProfilePill.jsx';
import { ErrorBoundary } from '../components/ui/ErrorBoundary.jsx';

/**
 * Member navigation items (mobile PWA bottom tab bar includes Profile;
 * desktop Dynamic Island omits Profile since the right-side avatar pill covers it).
 */
const MEMBER_NAV_ITEMS = [
  { to: ROUTES.DASHBOARD, icon: LayoutDashboard, label: 'Dashboard' },
  { to: ROUTES.WORKOUTS, icon: ClipboardList, label: 'Workouts' },
  { to: ROUTES.PASSES, icon: Ticket, label: 'Passes' },
  { to: ROUTES.PROFILE, icon: User, label: 'Profile' },
];

const DESKTOP_MEMBER_NAV_ITEMS = MEMBER_NAV_ITEMS.filter(
  (item) => item.to !== ROUTES.PROFILE
);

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
  const islandRef = useRef(null);

  const { isContracted, isManualExpanded, expand, contract } = useDynamicIsland({
    islandRef,
    pathname: location.pathname,
  });

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.HOME, { replace: true });
  };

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

            {/* Core Desktop Nav Links (Profile lives in the right avatar pill) */}
            <nav aria-label="Member navigation" className="island-nav-item flex items-center gap-1 whitespace-nowrap shrink-0">
              {DESKTOP_MEMBER_NAV_ITEMS.map((item) => {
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
              <UserProfilePill
                user={user}
                role={user?.role}
                onLogout={handleLogout}
                closeSignal={isContracted}
              />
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
            <UserProfilePill
              user={user}
              role={user?.role}
              onLogout={handleLogout}
              showName={false}
              compact
              ariaLabel="Member account menu"
            />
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
