import React, { useState, useRef, useEffect } from 'react';
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Dumbbell,
  LayoutDashboard,
  Ticket,
  ClipboardList,
  User,
  LogOut,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { ROUTES } from '../utils/constants.js';
import { cn } from '../utils/cn.js';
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
 * Member layout shell with Noir Iron floating glass top bar (desktop)
 * and fixed bottom tab bar (mobile PWA).
 *
 * @returns {JSX.Element}
 */
export function MemberLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate(ROUTES.HOME, { replace: true });
  };

  const displayName = user?.firstName
    ? `${user.firstName}${user?.lastName ? ` ${user.lastName[0]}.` : ''}`
    : 'Member';

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F4F4F5] flex flex-col font-sans">
      {/* Desktop Floating Glass Top Bar */}
      <header className="hidden md:block sticky top-4 z-50 px-4 sm:px-6 pt-4">
        <div className="max-w-7xl mx-auto h-16 px-5 rounded-2xl bg-[#0B0B0C]/85 backdrop-blur-md border border-[#27272A] flex items-center justify-between shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
          {/* Brand Logo */}
          <Link to={ROUTES.HOME} className="flex items-center gap-2.5 group focus:outline-none">
            <div className="w-9 h-9 rounded-xl bg-[#C8102E]/15 border border-[#C8102E]/35 flex items-center justify-center group-hover:bg-[#C8102E]/25 transition-colors">
              <Dumbbell className="w-4.5 h-4.5 text-[#C8102E]" />
            </div>
            <span className="text-lg font-bold font-display text-[#F4F4F5] tracking-wider uppercase">
              GYM<span className="text-[#C8102E]">PILOT</span>
            </span>
          </Link>

          {/* 4 Core Links */}
          <nav aria-label="Member navigation" className="flex items-center gap-1">
            {MEMBER_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === ROUTES.DASHBOARD}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors',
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
          <div className="flex items-center gap-2.5">
            <PwaInstallButton compact />
            <NotificationBell />

            {/* User Avatar Pill & Menu */}
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-[#141416] border border-[#27272A] hover:border-[#3F3F46] transition-colors focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
              >
                <span className="w-7 h-7 rounded-full bg-[#C8102E]/20 border border-[#C8102E]/40 text-[#F4F4F5] flex items-center justify-center font-bold text-xs uppercase">
                  {user?.firstName?.[0] || 'M'}
                </span>
                <span className="text-xs font-medium text-[#F4F4F5]">{displayName}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#8A8D93]" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 rounded-xl bg-[#141416] border border-[#27272A] shadow-2xl py-1.5 z-50 animate-fade-in"
                >
                  <Link
                    to={ROUTES.PROFILE}
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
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
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Top Bar (< 768px) */}
      <header className="md:hidden bg-[#0B0B0C]/90 backdrop-blur-md border-b border-[#27272A] sticky top-0 z-50">
        <div className="px-4 h-14 flex items-center justify-between">
          <Link to={ROUTES.HOME} className="flex items-center gap-2">
            <Dumbbell className="w-4.5 h-4.5 text-[#C8102E]" />
            <span className="text-base font-bold font-display text-[#F4F4F5] tracking-wider uppercase">
              GYM<span className="text-[#C8102E]">PILOT</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <PwaInstallButton compact />
            <NotificationBell />
            <div className="w-7 h-7 rounded-full bg-[#1E1E22] border border-[#27272A] flex items-center justify-center text-[#F4F4F5] font-bold text-xs uppercase">
              {user?.firstName?.[0] || 'M'}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="text-rose-400 hover:bg-rose-950/40 p-1.5 rounded-lg transition-colors"
              aria-label="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Page Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 md:pt-8 pb-24 md:pb-8">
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
