import React from 'react';
import { render, screen, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthProvider } from '../AuthContext.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { authApi } from '../../api/authApi.js';
import { setAccessToken } from '../../api/axiosClient.js';

vi.mock('../../api/authApi.js', () => ({
  authApi: {
    refreshToken: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    getMe: vi.fn(),
  },
}));

vi.mock('../../api/axiosClient.js', () => ({
  setAccessToken: vi.fn(),
  setSessionExpiredCallback: vi.fn(),
}));

let latestAuth = null;
function AuthProbe() {
  latestAuth = useAuth();
  return (
    <div>
      <span data-testid="auth-user">{latestAuth.user?.firstName || 'guest'}</span>
      <span data-testid="auth-token">{latestAuth.accessToken || 'none'}</span>
      <span data-testid="auth-profile">{latestAuth.profile?.bio || 'none'}</span>
    </div>
  );
}

describe('AuthProvider stale-attempt protection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    latestAuth = null;
    authApi.refreshToken.mockRejectedValue(new Error('No session cookie'));
    authApi.logout.mockResolvedValue({});
  });

  it('discards superseded login attempt before updating token, user, or profile', async () => {
    let resolveFirstLogin;
    let resolveSecondLogin;
    authApi.login
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveFirstLogin = resolve;
          })
      )
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveSecondLogin = resolve;
          })
      );

    authApi.getMe.mockResolvedValue({
      user: { id: 2, firstName: 'SecondUser', role: 'member' },
      profile: { bio: 'Second profile' },
      isProfileComplete: true,
    });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await waitFor(() => expect(latestAuth.isRestoring).toBe(false));

    let firstPromise;
    let secondPromise;
    await act(async () => {
      firstPromise = latestAuth.login({ email: 'one@test.com', password: 'Password@123' });
      secondPromise = latestAuth.login({ email: 'two@test.com', password: 'Password@123' });
    });

    await act(async () => {
      resolveSecondLogin({
        accessToken: 'token-2',
        user: { id: 2, firstName: 'SecondUser', role: 'member' },
      });
      await secondPromise;
    });

    expect(screen.getByTestId('auth-user')).toHaveTextContent('SecondUser');
    expect(screen.getByTestId('auth-token')).toHaveTextContent('token-2');
    expect(screen.getByTestId('auth-profile')).toHaveTextContent('Second profile');

    // Now the superseded first login resolves — must NOT overwrite token/user/profile
    let firstResult;
    await act(async () => {
      resolveFirstLogin({
        accessToken: 'stale-token-1',
        user: { id: 1, firstName: 'StaleUser', role: 'admin' },
      });
      firstResult = await firstPromise;
    });

    expect(firstResult).toBeNull();
    expect(screen.getByTestId('auth-user')).toHaveTextContent('SecondUser');
    expect(screen.getByTestId('auth-token')).toHaveTextContent('token-2');
    expect(screen.getByTestId('auth-profile')).toHaveTextContent('Second profile');
    expect(setAccessToken).not.toHaveBeenCalledWith('stale-token-1');
  });

  it('discards cancelled register attempt when cancelPendingAuth or logout runs before it resolves', async () => {
    let resolveRegister;
    authApi.register.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveRegister = resolve;
        })
    );

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await waitFor(() => expect(latestAuth.isRestoring).toBe(false));

    let regPromise;
    await act(async () => {
      regPromise = latestAuth.register({
        firstName: 'Pending',
        email: 'pending@test.com',
        password: 'Password@123',
      });
      latestAuth.cancelPendingAuth();
    });

    let regResult;
    await act(async () => {
      resolveRegister({
        accessToken: 'cancelled-reg-token',
        user: { id: 9, firstName: 'Pending', role: 'member' },
      });
      regResult = await regPromise;
    });

    expect(regResult).toBeNull();
    expect(screen.getByTestId('auth-user')).toHaveTextContent('guest');
    expect(screen.getByTestId('auth-token')).toHaveTextContent('none');
    expect(setAccessToken).not.toHaveBeenCalledWith('cancelled-reg-token');
  });
});
