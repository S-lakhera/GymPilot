import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import gsap from 'gsap';
import { ProfilePage } from '../../ProfilePage.jsx';

let mockAuthState;

vi.mock('../../../hooks/useAuth.js', () => ({
  useAuth: () => mockAuthState,
}));

vi.mock('../../../hooks/useToast.js', () => ({
  useToast: () => ({
    showToast: vi.fn(),
  }),
}));

vi.mock('../../../api/userApi.js', () => ({
  userApi: {
    getProfile: vi.fn().mockResolvedValue({
      user: {
        id: 2,
        firstName: 'Rahul',
        lastName: 'Sharma',
        email: 'rahul.sharma@gymforge.com',
        phone: '+91-9876543210',
      },
      profile: {
        date_of_birth: '1995-04-12',
        gender: 'male',
        emergency_contact_name: 'Pooja Sharma',
        emergency_contact_phone: '+91-9999988888',
        health_conditions: '',
      },
      isProfileComplete: true,
    }),
    updateProfile: vi.fn(),
  },
}));

describe('ProfilePage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState = {
      user: {
        id: 2,
        firstName: 'Rahul',
        lastName: 'Sharma',
        email: 'rahul.sharma@gymforge.com',
        phone: '+91-9876543210',
        createdAt: '2026-01-15T10:00:00Z',
      },
      profile: {
        date_of_birth: '1995-04-12',
        gender: 'male',
        emergency_contact_name: 'Pooja Sharma',
        emergency_contact_phone: '+91-9999988888',
      },
      isProfileComplete: true,
      role: 'member',
      restoreError: null,
      retryRestoreProfile: vi.fn(),
      updateUserProfile: vi.fn(),
      clearLocalSession: vi.fn(),
    };
  });

  it('renders Athlete Dossier hero header, sticky ID pass, readiness bar, and member modules', async () => {
    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>
    );

    expect(screen.getByText(/Athlete Credentials & Floor Clearance/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /ATHLETE\s+DOSSIER\./i })).toBeInTheDocument();
    expect(screen.getByText('Rahul Sharma')).toBeInTheDocument();
    expect(screen.getByText('MEMBER')).toBeInTheDocument();
    expect(screen.getByText('Profile Complete')).toBeInTheDocument();
    expect(screen.getByText('Floor Clearance Readiness')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText('Emergency Contact Filed')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('01 // PERSONAL IDENTITY')).toBeInTheDocument();
      expect(screen.getByText('02 // MEMBERSHIP & FLOOR SAFETY')).toBeInTheDocument();
      expect(screen.getByText('03 // HEALTH & MEDICAL NOTES')).toBeInTheDocument();
    });

    const heading = screen.getByRole('heading', { name: /ATHLETE\s+DOSSIER\./i });
    const tablist = screen.getByRole('tablist');
    const stickyRail = heading.closest('.lg\\:sticky');
    expect(stickyRail).not.toBeNull();
    expect(stickyRail).toContainElement(tablist);
  });

  it('switches between Profile Details and Security & Password tabs while preserving form state', async () => {
    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('01 // PERSONAL IDENTITY')).toBeVisible();
    });

    const detailsPanel = screen.getByRole('tabpanel');
    expect(detailsPanel).toHaveClass('focus-visible:ring-2');
    const rightColumn = detailsPanel.parentElement;
    expect(rightColumn).toHaveClass('lg:self-start');

    const securityTab = screen.getByRole('tab', { name: /Security & Password/i });
    fireEvent.click(securityTab);

    const securityPanel = screen.getByRole('tabpanel');
    expect(securityPanel).not.toHaveAttribute('hidden');
    expect(detailsPanel).toHaveAttribute('hidden');
    expect(rightColumn).toHaveClass('lg:self-center');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Change Password/i })).toBeVisible();
    });

    const currentPwdInput = screen.getByLabelText(/^Current Password/i);
    fireEvent.change(currentPwdInput, { target: { value: 'SecretPass123' } });

    const detailsTab = screen.getByRole('tab', { name: /Profile Details/i });
    fireEvent.click(detailsTab);

    await waitFor(() => {
      expect(screen.getByText('01 // PERSONAL IDENTITY')).toBeVisible();
    });
    expect(securityPanel).toHaveAttribute('hidden');
    expect(rightColumn).toHaveClass('lg:self-start');

    fireEvent.click(securityTab);
    expect(screen.getByLabelText(/^Current Password/i)).toHaveValue('SecretPass123');
  });

  it('supports keyboard ArrowDown navigation across vertical dossier tabs', async () => {
    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('01 // PERSONAL IDENTITY')).toBeInTheDocument();
    });

    const detailsTab = screen.getByRole('tab', { name: /Profile Details/i });
    fireEvent.keyDown(detailsTab, { key: 'ArrowDown' });

    const activePanel = screen.getByRole('tabpanel');
    expect(activePanel).not.toHaveAttribute('hidden');
    await waitFor(() => {
      expect(screen.getByText('04 // SECURITY CREDENTIALS')).toBeVisible();
    });
  });

  it('kills card-targeting GSAP tweens on unmount even if never hovered', async () => {
    const matchMediaSpy = vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      matches: query === '(pointer: fine)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    const killTweensSpy = vi.spyOn(gsap, 'killTweensOf');

    const { unmount } = render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('01 // PERSONAL IDENTITY')).toBeInTheDocument();
    });

    unmount();

    expect(killTweensSpy).toHaveBeenCalled();

    killTweensSpy.mockRestore();
    matchMediaSpy.mockRestore();
  });
});
