import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { MemberLayout } from '../MemberLayout.jsx';

vi.mock('../../hooks/useAuth.js', () => ({
  useAuth: () => ({
    user: { id: 1, firstName: 'John', role: 'member' },
    logout: vi.fn(),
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

  it('renders 4 navigation items excluding Coaching', () => {
    render(
      <MemoryRouter>
        <MemberLayout>
          <div>Member Content</div>
        </MemberLayout>
      </MemoryRouter>
    );

    // Verify presence of 4 primary navigation tabs
    expect(screen.getAllByText('Dashboard').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Passes').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Workouts').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Profile').length).toBeGreaterThan(0);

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
});
