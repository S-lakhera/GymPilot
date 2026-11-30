import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { PublicLayout } from '../PublicLayout.jsx';

vi.mock('../../hooks/useAuth.js', () => ({
  useAuth: () => ({
    isAuthenticated: false,
  }),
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
  });

  it('renders expanded desktop Dynamic Island at top of page (scrollY <= 100)', () => {
    render(
      <MemoryRouter>
        <PublicLayout>
          <div>Landing Body</div>
        </PublicLayout>
      </MemoryRouter>
    );

    const island = screen.getByTestId('public-dynamic-island');
    expect(island).toBeInTheDocument();
    expect(screen.getByText('Disciplines')).toBeInTheDocument();
    expect(screen.getByText('Memberships')).toBeInTheDocument();
    expect(screen.getByText('Workspaces')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /expand navigation/i })).not.toBeInTheDocument();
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

  it('toggles mobile sticky header section links menu', () => {
    render(
      <MemoryRouter>
        <PublicLayout>
          <div>Landing Body</div>
        </PublicLayout>
      </MemoryRouter>
    );

    const toggleBtn = screen.getByRole('button', { name: /toggle section navigation/i });
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('navigation', { name: /mobile sections/i })).not.toBeInTheDocument();

    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('navigation', { name: /mobile sections/i })).toBeInTheDocument();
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
