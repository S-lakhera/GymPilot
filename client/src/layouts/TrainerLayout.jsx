import React, { useState, useRef } from "react";
import { Outlet, NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import {
  Dumbbell,
  LayoutDashboard,
  Users,
  ClipboardList,
  CalendarDays,
  LogOut,
  User,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth.js";
import { ROUTES } from "../utils/constants.js";
import { cn } from "../utils/cn.js";
import { PwaInstallButton } from "../components/pwa/PwaInstallButton.jsx";
import { NotificationBell } from "../components/notifications/NotificationBell.jsx";
import { ErrorBoundary } from "../components/ui/ErrorBoundary.jsx";

/**
 * Trainer sidebar navigation link configuration.
 */
const TRAINER_NAV_ITEMS = [
  { to: ROUTES.DASHBOARD, icon: LayoutDashboard, label: "Dashboard" },
  { to: ROUTES.COACHING, icon: Users, label: "Coaching Roster" },
  { to: ROUTES.WORKOUTS, icon: ClipboardList, label: "Workouts" },
  { to: ROUTES.SCHEDULE, icon: CalendarDays, label: "Schedule" },
];

function getTrainerBreadcrumb(pathname) {
  if (pathname.startsWith(ROUTES.PROFILE)) return "Profile";
  const match = TRAINER_NAV_ITEMS.find((item) =>
    item.to === ROUTES.DASHBOARD ? pathname === item.to : pathname.startsWith(item.to)
  );
  return match?.label || "Overview";
}

/**
 * Trainer layout shell with Noir Iron left sidebar, top utility strip,
 * off-canvas mobile drawer, and content outlet.
 *
 * @returns {JSX.Element}
 */
export function TrainerLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    menuButtonRef.current?.focus();
  };

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.HOME, { replace: true });
  };

  const renderNavItem = (item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.to === ROUTES.DASHBOARD}
        onClick={() => {
          if (mobileMenuOpen) closeMobileMenu();
        }}
        className={({ isActive }) =>
          cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150",
            isActive
              ? "bg-[#141416] text-[#F4F4F5] border-l-[3px] border-[#C8102E] -ml-px"
              : "text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#141416]/60",
          )
        }
      >
        {({ isActive }) => (
          <>
            <Icon className={cn("w-4.5 h-4.5 flex-shrink-0", isActive ? "text-[#C8102E]" : "text-current")} />
            <span>{item.label}</span>
          </>
        )}
      </NavLink>
    );
  };

  const breadcrumb = getTrainerBreadcrumb(location.pathname);

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F4F4F5] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#0B0B0C] border-r border-[#27272A] sticky top-0 h-screen">
        <div className="h-16 flex items-center px-4 border-b border-[#27272A]">
          <Link to={ROUTES.HOME} className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-[#C8102E]/15 border border-[#C8102E]/35 flex items-center justify-center group-hover:bg-[#C8102E]/25 transition-colors">
              <Dumbbell className="w-5 h-5 text-[#C8102E]" />
            </div>
            <span className="text-lg font-bold font-display text-[#F4F4F5] tracking-wider uppercase">
              GYM<span className="text-[#C8102E]">PILOT</span>
            </span>
          </Link>
        </div>

        <nav aria-label="Trainer sidebar navigation" className="flex-1 p-3 space-y-1 overflow-y-auto">
          {TRAINER_NAV_ITEMS.map(renderNavItem)}
        </nav>

        <div className="p-3 border-t border-[#27272A] space-y-1">
          <NavLink
            to={ROUTES.PROFILE}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-[#141416] text-[#F4F4F5] border-l-[3px] border-[#C8102E] -ml-px"
                  : "text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#141416]/60",
              )
            }
          >
            {({ isActive }) => (
              <>
                <User className={cn("w-4.5 h-4.5", isActive ? "text-[#C8102E]" : "text-current")} />
                <span>Profile</span>
              </>
            )}
          </NavLink>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-400 hover:bg-rose-950/30 transition-colors w-full text-left"
          >
            <LogOut className="w-4.5 h-4.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-40 lg:hidden"
          onClick={closeMobileMenu}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        id="trainer-mobile-drawer"
        aria-hidden={!mobileMenuOpen}
        inert={!mobileMenuOpen ? "" : undefined}
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-[#0B0B0C] border-r border-[#27272A] flex flex-col transform transition-all duration-200 lg:hidden",
          mobileMenuOpen ? "translate-x-0 visible" : "-translate-x-full invisible",
        )}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-[#27272A]">
          <Link
            to={ROUTES.HOME}
            className="flex items-center gap-2.5"
            onClick={closeMobileMenu}
          >
            <Dumbbell className="w-5 h-5 text-[#C8102E]" />
            <span className="text-lg font-bold font-display text-[#F4F4F5] tracking-wider uppercase">
              GYM<span className="text-[#C8102E]">PILOT</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={closeMobileMenu}
            className="text-[#8A8D93] hover:text-[#F4F4F5] p-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {TRAINER_NAV_ITEMS.map(renderNavItem)}
        </nav>
        <div className="p-3 border-t border-[#27272A] space-y-1">
          <NavLink
            to={ROUTES.PROFILE}
            onClick={closeMobileMenu}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-[#141416] text-[#F4F4F5] border-l-[3px] border-[#C8102E] -ml-px"
                  : "text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#141416]/60",
              )
            }
          >
            <User className="w-4.5 h-4.5" />
            <span>Profile</span>
          </NavLink>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-400 hover:bg-rose-950/30 transition-colors w-full text-left"
          >
            <LogOut className="w-4.5 h-4.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[#0B0B0C] border-b border-[#27272A] flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden text-[#8A8D93] hover:text-[#F4F4F5] p-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="trainer-mobile-drawer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-display text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded-md bg-[#141416] border border-[#27272A] text-[#C8102E] shrink-0">
              Trainer Desk
            </span>
            <span className="hidden sm:inline text-xs text-[#8A8D93] truncate">
              / <span className="text-[#F4F4F5] font-medium">{breadcrumb}</span>
            </span>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <PwaInstallButton compact />
            <NotificationBell />
            <Link
              to={ROUTES.PROFILE}
              className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-[#141416] border border-[#27272A] hover:border-[#3F3F46] transition-colors"
            >
              <span className="w-7 h-7 rounded-full bg-[#C8102E]/20 border border-[#C8102E]/40 text-[#F4F4F5] flex items-center justify-center font-bold text-xs uppercase">
                {user?.firstName?.[0] || "T"}
              </span>
              <span className="hidden sm:block text-xs font-medium text-[#F4F4F5]">
                {user?.firstName || "Trainer"}
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <ErrorBoundary variant="content" key={location.pathname}>
            {children || <Outlet />}
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}

export default TrainerLayout;
