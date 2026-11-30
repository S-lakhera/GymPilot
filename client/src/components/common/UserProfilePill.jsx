import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Download, LayoutDashboard, LogOut, ShieldCheck } from 'lucide-react';
import { ROUTES } from '../../utils/constants.js';
import { cn } from '../../utils/cn.js';
import { usePwa } from '../../hooks/usePwa.js';

/**
 * Shared avatar pill button + dropdown account menu used across Dynamic Island
 * and mobile headers in both MemberLayout and PublicLayout.
 *
 * @param {{
 *   user?: { firstName?: string, lastName?: string, role?: string }|null,
 *   role?: string|null,
 *   onLogout: () => void|Promise<void>,
 *   showName?: boolean,
 *   firstNameOnly?: boolean,
 *   nameClassName?: string,
 *   showDashboardItem?: boolean,
 *   showInstallItem?: boolean,
 *   closeSignal?: unknown,
 *   ariaLabel?: string,
 *   compact?: boolean
 * }} props
 * @returns {JSX.Element}
 */
export function UserProfilePill({
  user,
  role,
  onLogout,
  showName = true,
  firstNameOnly = false,
  nameClassName = '',
  showDashboardItem = false,
  showInstallItem = false,
  closeSignal,
  ariaLabel,
  compact = false,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);
  const menuListRef = useRef(null);
  const location = useLocation();
  const { isInstallable, installApp } = usePwa();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (closeSignal) {
      setMenuOpen(false);
    }
  }, [closeSignal]);

  useEffect(() => {
    if (menuOpen) {
      const firstItem = menuListRef.current?.querySelector('[role="menuitem"]');
      firstItem?.focus();
    }
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleTriggerKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setMenuOpen((prev) => !prev);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!menuOpen) {
          setMenuOpen(true);
        }
      }
    },
    [menuOpen]
  );

  const handleMenuKeyDown = useCallback((e) => {
    const items = Array.from(menuListRef.current?.querySelectorAll('[role="menuitem"]') || []);
    if (items.length === 0) return;

    const currentIdx = items.indexOf(document.activeElement);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % items.length;
      items[nextIdx]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIdx = currentIdx <= 0 ? items.length - 1 : currentIdx - 1;
      items[prevIdx]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setMenuOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'Tab') {
      setMenuOpen(false);
    }
  }, []);

  const effectiveRole = (role || user?.role || 'member').toLowerCase();
  const portalLabel =
    effectiveRole === 'admin'
      ? 'Admin Portal'
      : effectiveRole === 'trainer'
        ? 'Trainer Portal'
        : 'Member Portal';

  const firstWordName = user?.firstName?.trim().split(/\s+/)[0] || '';
  const displayName = user?.firstName
    ? `${user.firstName}${user?.lastName ? ` ${user.lastName[0]}.` : ''}`
    : 'Member';
  const pillLabel = firstNameOnly ? (firstWordName || 'Member') : displayName;

  const initial = firstWordName[0] || 'M';

  const handleLogoutClick = async () => {
    setMenuOpen(false);
    await onLogout?.();
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        aria-label={ariaLabel}
        className={cn(
          'flex items-center rounded-full bg-[#141416] border border-[#27272A] hover:border-[#3F3F46] transition-colors focus:outline-none focus:ring-2 focus:ring-[#C8102E]',
          compact || !showName ? 'gap-1 pl-1 pr-1.5 py-1' : 'gap-2 pl-1.5 pr-2.5 py-1'
        )}
      >
        <span
          className={cn(
            'rounded-full bg-[#C8102E]/20 border border-[#C8102E]/40 text-[#F4F4F5] flex items-center justify-center font-bold uppercase',
            compact || !showName ? 'w-6 h-6 text-[11px]' : 'w-7 h-7 text-xs'
          )}
        >
          {initial}
        </span>
        {showName && (
          <span className={cn('text-xs font-medium text-[#F4F4F5] max-w-[96px] truncate', nameClassName)}>
            {pillLabel}
          </span>
        )}
        <ChevronDown
          className={cn(
            'text-[#8A8D93] shrink-0',
            compact || !showName ? 'w-3 h-3' : 'w-3.5 h-3.5'
          )}
        />
      </button>

      {menuOpen && (
        <div
          ref={menuListRef}
          role="menu"
          onKeyDown={handleMenuKeyDown}
          className="absolute right-0 mt-2 w-52 rounded-xl bg-[#141416] border border-[#27272A] shadow-2xl py-1.5 z-50 animate-fade-in"
        >
          <div className="px-3.5 py-2 border-b border-[#27272A] text-xs">
            <p className="font-semibold text-[#F4F4F5] truncate">{displayName}</p>
            <p className="text-[11px] text-[#8A8D93] uppercase tracking-wider">{portalLabel}</p>
          </div>

          {showDashboardItem && (
            <Link
              to={ROUTES.DASHBOARD}
              role="menuitem"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#F4F4F5] hover:bg-[#1E1E22] focus:bg-[#1E1E22] focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F4F4F5] transition-colors"
            >
              <LayoutDashboard className="w-4 h-4 text-[#C8102E]" />
              <span>Dashboard</span>
            </Link>
          )}

          <Link
            to={ROUTES.PROFILE}
            role="menuitem"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#F4F4F5] hover:bg-[#1E1E22] focus:bg-[#1E1E22] focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F4F4F5] transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-[#C8102E]" />
            <span>Profile &amp; Security</span>
          </Link>

          {showInstallItem && isInstallable && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                installApp();
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#F4F4F5] hover:bg-[#1E1E22] focus:bg-[#1E1E22] focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F4F4F5] transition-colors text-left"
            >
              <Download className="w-4 h-4 text-[#C8102E]" />
              <span>Install App</span>
            </button>
          )}

          <div className="my-1 border-t border-[#27272A]" />

          <button
            type="button"
            role="menuitem"
            onClick={handleLogoutClick}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-rose-400 hover:bg-rose-950/30 focus:bg-rose-950/30 focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F4F4F5] transition-colors text-left"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default UserProfilePill;

