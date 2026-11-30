import React from 'react';
import { render, screen, fireEvent, act, within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { MemberLayout } from '../MemberLayout.jsx';

vi.mock('../../hooks/useAuth.js', () => ({
  useAuth: () => ({
    user: { id: 1, firstName: 'John', role: 'member' },
    logout: vi.fn(),
  }),
}));

vi.mock('../../hooks/usePwa.js', () => ({
  usePwa: () => ({
    isInstallable: true,
    installApp: vi.fn(),
  }),
}));

const setScrollY = (value) => {
  Object.defineProperty(window, 'scrollY', {
    value,
    writable: true,
    configurable: true,
  });
};

describe('MemberLayout Component', () => {
  beforeEach(() => {
    setScrollY(0);
  });

  it('orders Workouts before Passes, hides Profile on desktop center nav, and keeps 4 items on mobile bottom nav', () => {
    render(
      <MemoryRouter>
        <MemberLayout>
          <div>Member Content</div>
        </MemberLayout>
      </MemoryRouter>
    );

    // Desktop center nav: Dashboard -> Workouts -> Passes (no Profile link)
    const desktopNav = screen.getByRole('navigation', { name: /^member navigation$/i });
    const desktopLinks = within(desktopNav).getAllByRole('link');
    expect(desktopLinks.map((el) => el.textContent.trim())).toEqual([
      'Dashboard',
      'Workouts',
      'Passes',
    ]);
    expect(within(desktopNav).queryByText('Profile')).not.toBeInTheDocument();

    // Mobile bottom nav: Dashboard -> Workouts -> Passes -> Profile
    const mobileNav = screen.getByRole('navigation', { name: /mobile member navigation/i });
    const mobileLinks = within(mobileNav).getAllByRole('link');
    expect(mobileLinks.map((el) => el.textContent.trim())).toEqual([
      'Dashboard',
      'Workouts',
      'Passes',
      'Profile',
    ]);

    // Verify Coaching is NOT rendered in member navigation
    expect(screen.queryByText('Coaching')).not.toBeInTheDocument();
  });

  it('morphs desktop Dynamic Island on scroll > 100px and restores via click, Escape, outside click, and >60px scroll', () => {
    render(
      <MemoryRouter>
        <div>
          <div data-testid="outside-member-area">Outside</div>
          <MemberLayout>
            <div>Member Content</div>
          </MemberLayout>
        </div>
      </MemoryRouter>
    );

    const island = screen.getByTestId('member-dynamic-island');
    expect(island).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /expand navigation/i })).not.toBeInTheDocument();

    // Scroll down past threshold -> compact pill renders
    act(() => {
      setScrollY(160);
      window.dispatchEvent(new Event('scroll'));
    });

    expect(screen.getByRole('button', { name: /expand navigation/i })).toBeInTheDocument();

    // Expand manually -> highlight border applied
    fireEvent.click(screen.getByRole('button', { name: /expand navigation/i }));
    expect(screen.queryByRole('button', { name: /expand navigation/i })).not.toBeInTheDocument();
    expect(island.className).toContain('border-[#C8102E]/40');

    // Escape dismisses back to pill
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByRole('button', { name: /expand navigation/i })).toBeInTheDocument();

    // Expand again -> outside click contracts back to pill
    fireEvent.click(screen.getByRole('button', { name: /expand navigation/i }));
    fireEvent.mouseDown(screen.getByTestId('outside-member-area'));
    expect(screen.getByRole('button', { name: /expand navigation/i })).toBeInTheDocument();

    // Expand again -> scrolling > 60px contracts back to pill
    fireEvent.click(screen.getByRole('button', { name: /expand navigation/i }));
    act(() => {
      setScrollY(240);
      window.dispatchEvent(new Event('scroll'));
    });
    expect(screen.getByRole('button', { name: /expand navigation/i })).toBeInTheDocument();

    // Scroll back to top <= 100px restores full island
    act(() => {
      setScrollY(20);
      window.dispatchEvent(new Event('scroll'));
    });
    expect(screen.queryByRole('button', { name: /expand navigation/i })).not.toBeInTheDocument();
  });

  it('supports keyboard navigation for account menus and keeps mobile menu open on scroll contraction', () => {
    render(
      <MemoryRouter>
        <MemberLayout>
          <div>Member Content</div>
        </MemberLayout>
      </MemoryRouter>
    );

    const mobileTrigger = screen.getByRole('button', { name: /member account menu/i });
    // Post-login member headers keep Install App inside profile dropdown instead of navbar icon button
    expect(screen.queryByRole('button', { name: /install gymforge app/i })).not.toBeInTheDocument();

    fireEvent.keyDown(mobileTrigger, { key: 'Enter' });

    const menuItems = screen.getAllByRole('menuitem');
    expect(menuItems.length).toBeGreaterThanOrEqual(3);
    expect(screen.getByRole('menuitem', { name: /install app/i })).toBeInTheDocument();
    expect(document.activeElement).toBe(menuItems[0]);

    fireEvent.keyDown(screen.getByRole('menu'), { key: 'ArrowDown' });
    expect(document.activeElement).toBe(menuItems[1]);

    // Scroll past contraction threshold -> mobile menu stays open
    act(() => {
      setScrollY(160);
      window.dispatchEvent(new Event('scroll'));
    });
    expect(screen.getByRole('menu')).toBeInTheDocument();

    // Escape closes menu and restores focus to trigger
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(mobileTrigger);
  });
});
