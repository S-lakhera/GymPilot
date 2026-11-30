import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ToastProvider } from '../ToastContext.jsx';
import { useToast } from '../../hooks/useToast.js';

let latestToastApi = null;
function ToastProbe() {
  latestToastApi = useToast();
  return null;
}

function renderWithToast() {
  return render(
    <ToastProvider>
      <ToastProbe />
    </ToastProvider>
  );
}

describe('ToastProvider & Noir Iron Toast Renderer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    latestToastApi = null;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('positions viewport top-center below sticky header on mobile and bottom-right on desktop', () => {
    renderWithToast();

    act(() => {
      latestToastApi.toast.success('Access granted. Welcome back to the floor.');
    });

    const viewport = screen.getByTestId('toast-viewport');
    expect(viewport.className).toContain('top-16');
    expect(viewport.className).toContain('inset-x-4');
    expect(viewport.className).toContain('md:bottom-6');
    expect(viewport.className).toContain('md:right-6');
    expect(viewport.className).toContain('gap-[10px]');
  });

  it('renders semantic obsidian-glass cards, eyebrows, Lucide badges, and supports toast.* & positional calls', () => {
    renderWithToast();

    act(() => {
      latestToastApi.toast.success('Pass activated. Floor access privileges are now live.');
      latestToastApi.toast.error('Transaction incomplete. No charges were applied—try again.');
      latestToastApi.showToast('Offline mode — action queued and will auto-sync once reconnected.', {
        type: 'warning',
        offline: true,
        eyebrow: 'OFFLINE QUEUE',
      });
    });

    expect(screen.getByText('VERIFIED')).toBeInTheDocument();
    expect(screen.getByText('ACTION FAILED')).toBeInTheDocument();
    expect(screen.getByText('OFFLINE QUEUE')).toBeInTheDocument();

    const successToast = screen.getByText(/Pass activated/i).closest('[role="status"]');
    expect(successToast.className).toContain('bg-[#141416]/95');
    expect(successToast.className).toContain('border-l-2');
    expect(successToast.querySelector('svg')).toBeTruthy();

    const errorToast = screen.getByText(/Transaction incomplete/i).closest('[role="alert"]');
    expect(errorToast.className).toContain('border-l-[#C8102E]/70');
  });

  it('caps visible stack to 3 concurrent toasts and dismisses via X button', () => {
    renderWithToast();

    act(() => {
      latestToastApi.toast.info('Toast One');
      latestToastApi.toast.info('Toast Two');
      latestToastApi.toast.info('Toast Three');
      latestToastApi.toast.info('Toast Four');
    });

    expect(screen.queryByText('Toast One')).not.toBeInTheDocument();
    expect(screen.getByText('Toast Two')).toBeInTheDocument();
    expect(screen.getByText('Toast Three')).toBeInTheDocument();
    expect(screen.getByText('Toast Four')).toBeInTheDocument();

    const dismissButtons = screen.getAllByRole('button', { name: /dismiss notification/i });
    expect(dismissButtons).toHaveLength(3);

    fireEvent.click(dismissButtons[0]);
    expect(screen.queryByText('Toast Two')).not.toBeInTheDocument();
  });

  it('pauses auto-dismiss countdown on hover and resumes when pointer leaves', () => {
    renderWithToast();

    act(() => {
      latestToastApi.showToast({
        type: 'success',
        message: 'Check-in verified. Session recorded on your streak.',
        duration: 3000,
      });
    });

    const toastEl = screen
      .getByText('Check-in verified. Session recorded on your streak.')
      .closest('[role="status"]');

    // Advance 2000ms, then hover to pause
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByText('Check-in verified. Session recorded on your streak.')).toBeInTheDocument();

    fireEvent.mouseEnter(toastEl);

    // Advancing another 4000ms while hovered must NOT dismiss
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getByText('Check-in verified. Session recorded on your streak.')).toBeInTheDocument();

    // Unhover -> remaining ~1000ms runs out and dismisses
    fireEvent.mouseLeave(toastEl);
    act(() => {
      vi.advanceTimersByTime(1100);
    });
    expect(
      screen.queryByText('Check-in verified. Session recorded on your streak.')
    ).not.toBeInTheDocument();
  });
});
