import React from 'react';
import { render, screen, fireEvent, act, within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { PublicLayout } from '../PublicLayout.jsx';

const mockUseAuth = vi.fn();
vi.mock('../../hooks/useAuth.js', () => ({
  useAuth: () => mockUseAuth(),
}));

const mockUsePwa = vi.fn();
vi.mock('../../hooks/usePwa.js', () => ({
  usePwa: () => mockUsePwa(),
}));

const setScrollY = (value) => {
  Object.defineProperty(window, 'scrollY', {
    value,
    writable: true,
    configurable: true,
  });
};

describe('PublicLayout Dynamic Island & Mobile Header', () => {
  beforeEach(() => {
    setScrollY(0);
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      user: null,
      role: null,
      logout: vi.fn(),
    });
    mockUsePwa.mockReturnValue({
      isInstallable: true,
      installApp: vi.fn(),
    });
  });

  it('renders expanded desktop Dynamic Island at top of page with Disciplines, Workspaces, Memberships order', () => {
    render(
      <MemoryRouter>
        <PublicLayout>
          <div>Landing Body</div>
        </PublicLayout>
      </MemoryRouter>
    );

    const island = screen.getByTestId('public-dynamic-island');
    expect(island).toBeInTheDocument();

    const primaryNav = screen.getByRole('navigation', { name: /primary sections/i });
    const navLinks = within(primaryNav).getAllByRole('link');
    expect(navLinks.map((el) => el.textContent.trim())).toEqual([
      'Disciplines',
      'Workspaces',
      'Memberships',
    ]);
    expect(screen.queryByRole('button', { name: /expand navigation/i })).not.toBeInTheDocument();

    // Pre-login (guest): Download icon remains visible in both desktop and mobile navbars
    const accountNav = screen.getByRole('navigation', { name: /account actions/i });
    expect(within(accountNav).getByRole('button', { name: /install gymforge app/i })).toBeInTheDocument();
    const mobileHeader = screen.getByTestId('public-mobile-header');
    expect(within(mobileHeader).getByRole('button', { name: /install gymforge app/i })).toBeInTheDocument();
  });

  it('contracts into Dynamic Island pill when scrolled past 100px and restores on scroll back to top', () => {
    render(
      <MemoryRouter>
        <PublicLayout>
          <div>Landing Body</div>
        </PublicLayout>
      </MemoryRouter>
    );

    act(() => {
      setScrollY(180);
      window.dispatchEvent(new Event('scroll'));
    });

    expect(screen.getByRole('button', { name: /expand navigation/i })).toBeInTheDocument();
    expect(screen.queryByText('Disciplines')).not.toBeInTheDocument();

    act(() => {
      setScrollY(40);
      window.dispatchEvent(new Event('scroll'));
    });

    expect(screen.queryByRole('button', { name: /expand navigation/i })).not.toBeInTheDocument();
    expect(screen.getByText('Disciplines')).toBeInTheDocument();
  });

  it('expands on pill click with crimson highlight and contracts on Escape, outside click, or >60px scroll', () => {
    render(
      <MemoryRouter>
        <div>
          <div data-testid="outside-area">Outside</div>
          <PublicLayout>
            <div>Landing Body</div>
          </PublicLayout>
        </div>
      </MemoryRouter>
    );

    act(() => {
      setScrollY(150);
      window.dispatchEvent(new Event('scroll'));
    });

    // Click pill to expand
    fireEvent.click(screen.getByRole('button', { name: /expand navigation/i }));

    const island = screen.getByTestId('public-dynamic-island');
    expect(screen.getByText('Disciplines')).toBeInTheDocument();
    expect(island.className).toContain('border-[#C8102E]/40');

    // Escape dismisses back to pill
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByRole('button', { name: /expand navigation/i })).toBeInTheDocument();

    // Expand again and test outside click dismissal
    fireEvent.click(screen.getByRole('button', { name: /expand navigation/i }));
    expect(screen.getByText('Disciplines')).toBeInTheDocument();
    fireEvent.mouseDown(screen.getByTestId('outside-area'));
    expect(screen.getByRole('button', { name: /expand navigation/i })).toBeInTheDocument();

    // Expand again and test > 60px further scroll re-contraction
    fireEvent.click(screen.getByRole('button', { name: /expand navigation/i }));
    expect(screen.getByText('Disciplines')).toBeInTheDocument();

    act(() => {
      setScrollY(230); // 230 - 150 = 80 > 60
      window.dispatchEvent(new Event('scroll'));
    });
    expect(screen.getByRole('button', { name: /expand navigation/i })).toBeInTheDocument();
  });

  it('removes hamburger menu on mobile and renders profile pill + download icon for authenticated users', () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      user: { firstName: 'Rahul', lastName: 'Sharma', role: 'member' },
      role: 'member',
      logout: vi.fn(),
    });

    render(
      <MemoryRouter>
        <PublicLayout>
          <div>Landing Body</div>
        </PublicLayout>
      </MemoryRouter>
    );

    // No hamburger menu or mobile section links drawer
    expect(screen.queryByRole('button', { name: /toggle section navigation/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: /mobile sections/i })).not.toBeInTheDocument();

    // Desktop right utility cluster shows profile pill (name hidden below lg for tablet fit) to the left of Dashboard button
    // Post-login: Download icon is NOT rendered directly in desktop navbar
    const accountNav = screen.getByRole('navigation', { name: /account actions/i });
    expect(within(accountNav).queryByRole('button', { name: /install gymforge app/i })).not.toBeInTheDocument();
    const accountButtons = within(accountNav).getAllByRole('button');
    // Profile pill, Dashboard button
    expect(accountButtons.some((btn) => btn.textContent.includes('Rahul'))).toBe(true);
    const profileBtn = accountButtons.find((btn) => btn.textContent.includes('Rahul'));
    const profileNameSpan = profileBtn.querySelector('.hidden.lg\\:inline');
    expect(profileNameSpan).toBeTruthy();
    const dashboardBtn = within(accountNav).getByRole('button', { name: /dashboard/i });
    expect(
      profileBtn.compareDocumentPosition(dashboardBtn) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    // Clicking desktop profile pill exposes Install App inside dropdown
    fireEvent.click(profileBtn);
    expect(within(accountNav).getByRole('menuitem', { name: /install app/i })).toBeInTheDocument();
    fireEvent.click(profileBtn);

    // Mobile header renders short profile pill (first word only) + mandatory Dashboard button,
    // with Install App moved cleanly inside the dropdown menu and no hamburger
    const mobileHeader = screen.getByTestId('public-mobile-header');
    expect(
      within(mobileHeader).queryByRole('button', { name: /install gymforge app/i })
    ).not.toBeInTheDocument();
    const mobileMenuBtn = within(mobileHeader).getByRole('button', { name: /account menu/i });
    expect(mobileMenuBtn).toHaveTextContent('Rahul');
    expect(mobileMenuBtn).not.toHaveTextContent('Rahul S.');
    const mobileDashboardBtn = within(mobileHeader).getByRole('button', { name: /dashboard/i });
    expect(mobileDashboardBtn).toBeInTheDocument();

    // Clicking profile pill opens account menu including Install App item and contrasting focus-visible rings on every menuitem
    fireEvent.click(mobileMenuBtn);
    const profileItem = screen.getByRole('menuitem', { name: /profile & security/i });
    const installItem = screen.getByRole('menuitem', { name: /install app/i });
    const signOutItem = screen.getByRole('menuitem', { name: /sign out/i });
    for (const item of [profileItem, installItem, signOutItem]) {
      expect(item).toBeInTheDocument();
      expect(item.className).toContain('focus-visible:ring-[#F4F4F5]');
    }
  });

  it('performs smooth width/height FLIP morphing on both contraction and expansion', () => {
    render(
      <MemoryRouter>
        <PublicLayout>
          <div>Landing Body</div>
        </PublicLayout>
      </MemoryRouter>
    );

    const island = screen.getByTestId('public-dynamic-island');
    island.getBoundingClientRect = vi.fn(() => {
      const isExpanded = island.className.includes('max-w-6xl');
      const width = isExpanded ? 1152 : 196;
      const height = isExpanded ? 64 : 44;
      return {
        width,
        height,
        top: 16,
        left: 0,
        right: width,
        bottom: 16 + height,
        x: 0,
        y: 16,
      };
    });

    // Contract smoothly from 1152x64 -> 196x44
    act(() => {
      setScrollY(150);
      window.dispatchEvent(new Event('scroll'));
    });

    expect(screen.getByRole('button', { name: /expand navigation/i })).toBeInTheDocument();
    expect(island.getBoundingClientRect).toHaveBeenCalled();

    // Expand smoothly from 196x44 -> 1152x64
    fireEvent.click(screen.getByRole('button', { name: /expand navigation/i }));
    expect(screen.getByText('Disciplines')).toBeInTheDocument();
  });
});
