import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  LogIn,
  Shield,
  Users,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Mail,
  Lock,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import { ROUTES } from '../../utils/constants.js';
import { loginSchema } from '../../schemas/authSchemas.js';
import { mapServerErrorsToForm } from '../../utils/formErrorUtils.js';
import { Button } from '../../components/ui/button.jsx';
import { Input } from '../../components/ui/input.jsx';
import { Field, FieldLabel, FieldError } from '../../components/ui/field.jsx';
import { BrandLogo } from '../../components/common/BrandLogo.jsx';
import { LandingHeroBackdrop } from '../../components/auth/LandingHeroBackdrop.jsx';
import { createMotionContext } from '../../utils/gsapConfig.js';

/**
 * Authentication Login Modal Page.
 * Renders a centered floating glass card over the blurred hero backdrop,
 * supports Escape / backdrop click / X dismissal to `/`, segmented Sign In / Sign Up switching,
 * and always-available Quick Demo Access role pills.
 *
 * @returns {JSX.Element}
 */
export function LoginPage() {
  const { login, cancelPendingAuth, sessionExpiredMessage, clearSessionExpiredNotice } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [showPassword, setShowPassword] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const navTimeoutRef = useRef(null);
  const coldStartTimeoutRef = useRef(null);
  const modalCardRef = useRef(null);
  const isMountedRef = useRef(true);
  const submissionIdRef = useRef(0);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useLayoutEffect(() => {
    const cleanup = createMotionContext((gsap) => {
      if (modalCardRef.current) {
        gsap.fromTo(
          modalCardRef.current,
          { scale: 0.96, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.25, ease: 'power2.out' }
        );
      }
    }, modalCardRef);

    return cleanup;
  }, []);

  const dismissModal = useCallback(() => {
    submissionIdRef.current += 1;
    cancelPendingAuth?.();
    if (navTimeoutRef.current) clearTimeout(navTimeoutRef.current);
    if (coldStartTimeoutRef.current) clearTimeout(coldStartTimeoutRef.current);
    navigate(ROUTES.HOME);
  }, [navigate, cancelPendingAuth]);

  useEffect(() => {
    isMountedRef.current = true;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        dismissModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      isMountedRef.current = false;
      submissionIdRef.current += 1;
      cancelPendingAuth?.();
      window.removeEventListener('keydown', handleKeyDown);
      if (navTimeoutRef.current) clearTimeout(navTimeoutRef.current);
      if (coldStartTimeoutRef.current) clearTimeout(coldStartTimeoutRef.current);
    };
  }, [dismissModal, cancelPendingAuth]);

  const fromLocation = location.state?.from;
  const destination = fromLocation
    ? typeof fromLocation === 'string'
      ? fromLocation
      : `${fromLocation.pathname || ''}${fromLocation.search || ''}${fromLocation.hash || ''}` || ROUTES.DASHBOARD
    : ROUTES.DASHBOARD;

  const onSubmit = async (data) => {
    const submissionId = ++submissionIdRef.current;
    setSuccessMsg(null);
    if (coldStartTimeoutRef.current) clearTimeout(coldStartTimeoutRef.current);

    coldStartTimeoutRef.current = setTimeout(() => {
      if (!isMountedRef.current || submissionId !== submissionIdRef.current) return;
      showToast({
        type: 'warning',
        eyebrow: 'SYSTEM WARM-UP',
        message: 'Waking up GymForge servers. Please hold...',
        duration: 8000,
      });
    }, 1500);

    try {
      const user = await login(data);
      if (coldStartTimeoutRef.current) clearTimeout(coldStartTimeoutRef.current);
      if (!user || !isMountedRef.current || submissionId !== submissionIdRef.current) {
        return;
      }

      const greeting = `Welcome back, ${user.firstName}!`;
      setSuccessMsg(`${greeting} Redirecting...`);
      showToast({
        type: 'success',
        eyebrow: 'VERIFIED',
        message: 'Access granted. Welcome back to the floor.',
      });

      navTimeoutRef.current = setTimeout(() => {
        if (!isMountedRef.current || submissionId !== submissionIdRef.current) return;
        navigate(destination, { replace: true });
      }, 350);
    } catch (err) {
      if (coldStartTimeoutRef.current) clearTimeout(coldStartTimeoutRef.current);
      if (!isMountedRef.current || submissionId !== submissionIdRef.current) {
        return;
      }
      mapServerErrorsToForm(err, setError);
      const isNetworkErr =
        !err?.status &&
        (err?.code === 'NETWORK_ERROR' ||
          err?.code === 'ERR_NETWORK' ||
          err?.code === 'ECONNABORTED');
      showToast({
        type: 'danger',
        eyebrow: 'ACTION FAILED',
        message: isNetworkErr
          ? 'Connection interrupted. Unable to sync with GymForge servers.'
          : 'Authentication failed. Verify your email and password.',
      });
    }
  };

  const handleQuickLogin = async (quickEmail, quickPassword) => {
    if (isSubmitting) return;
    setValue('email', quickEmail, { shouldValidate: true });
    setValue('password', quickPassword, { shouldValidate: true });
    await handleSubmit(onSubmit)();
  };

  return (
    <>
      <LandingHeroBackdrop />

      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B0B0C]/75 backdrop-blur-md overflow-y-auto"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            dismissModal();
          }
        }}
      >
        <div
          ref={modalCardRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-modal-title"
          className="w-full max-w-md bg-[#141416] border border-[#27272A] rounded-2xl p-6 sm:p-8 shadow-2xl relative my-auto space-y-5"
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={dismissModal}
            aria-label="Close authentication modal"
            className="absolute top-4 right-4 p-1.5 rounded-lg text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22] transition-colors focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="text-center space-y-1.5 pt-1">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-[#0B0B0C] border border-[#27272A] mb-1 shadow-md">
              <BrandLogo size="md" showText={false} />
            </div>
            <h1
              id="login-modal-title"
              className="text-3xl font-bold font-display uppercase tracking-normal text-[#F4F4F5]"
            >
              Welcome Back
            </h1>
            <p className="text-xs text-[#8A8D93]">
              Sign in to access your GymForge training and operations workspace.
            </p>
          </div>

          {/* Segmented Mode Switcher */}
          <div className="bg-[#0B0B0C] p-1 rounded-lg border border-[#27272A] grid grid-cols-2 gap-1 text-xs font-semibold">
            <span
              aria-current="page"
              className="py-2 rounded-md bg-[#1E1E22] border border-[#27272A] text-[#F4F4F5] text-center shadow-sm"
            >
              Sign In
            </span>
            <Link
              to={ROUTES.REGISTER}
              state={location.state}
              className="py-2 rounded-md text-[#8A8D93] hover:text-[#F4F4F5] text-center transition-colors"
            >
              Sign Up
            </Link>
          </div>

          {/* Session Expired Notice */}
          {sessionExpiredMessage && (
            <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-300 text-sm flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-400" />
                <p className="text-xs">{sessionExpiredMessage}</p>
              </div>
              <button
                type="button"
                onClick={clearSessionExpiredNotice}
                className="text-xs underline hover:no-underline font-medium shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Root Server Error Alert */}
          {errors.root?.server && (
            <div className="p-3.5 rounded-lg bg-rose-950/60 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 animate-slide-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errors.root.server.message}</span>
            </div>
          )}

          {/* Success Alert */}
          {successMsg && (
            <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs flex items-center gap-2 animate-slide-in">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Credential Form */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <Field>
              <FieldLabel htmlFor="login-email" required>
                Email Address
              </FieldLabel>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                aria-required="true"
                aria-describedby={errors.email ? 'login-email-error' : undefined}
                startIcon={Mail}
                hasError={Boolean(errors.email)}
                placeholder="you@example.com"
                {...register('email')}
              />
              <FieldError id="login-email-error" error={errors.email} />
            </Field>

            <Field>
              <FieldLabel htmlFor="login-password" required>
                Password
              </FieldLabel>
              <Input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                aria-required="true"
                aria-describedby={errors.password ? 'login-password-error' : undefined}
                startIcon={Lock}
                hasError={Boolean(errors.password)}
                placeholder="••••••••"
                endSlot={
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-[#8A8D93] hover:text-[#F4F4F5] transition-colors cursor-pointer p-1 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
                {...register('password')}
              />
              <FieldError id="login-password-error" error={errors.password} />
            </Field>

            <Button
              type="submit"
              isLoading={isSubmitting}
              className="w-full py-2.5 text-sm"
            >
              <LogIn className="w-4 h-4" />
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>

          {/* Quick Demo Access */}
          <div className="pt-2 space-y-2.5">
            <div className="relative flex items-center justify-center">
              <div className="border-t border-[#27272A] w-full" />
              <span className="bg-[#141416] px-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8A8D93] whitespace-nowrap">
                Quick Demo Access
              </span>
              <div className="border-t border-[#27272A] w-full" />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('rahul.sharma@gmail.com', 'Password@123')}
                disabled={isSubmitting}
                className="p-2 rounded-lg bg-[#1E1E22] border border-[#27272A] hover:border-[#C8102E] text-center text-xs font-semibold text-[#F4F4F5] flex flex-col items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
              >
                <UserCheck className="w-3.5 h-3.5 text-[#C8102E]" />
                <span>Member</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('trainer.alex@gympilot.com', 'Password@123')}
                disabled={isSubmitting}
                className="p-2 rounded-lg bg-[#1E1E22] border border-[#27272A] hover:border-[#C8102E] text-center text-xs font-semibold text-[#F4F4F5] flex flex-col items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Users className="w-3.5 h-3.5 text-[#C8102E]" />
                <span>Trainer</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('admin@gympilot.com', 'Password@123')}
                disabled={isSubmitting}
                className="p-2 rounded-lg bg-[#1E1E22] border border-[#27272A] hover:border-[#C8102E] text-center text-xs font-semibold text-[#F4F4F5] flex flex-col items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Shield className="w-3.5 h-3.5 text-[#C8102E]" />
                <span>Admin</span>
              </button>
            </div>
          </div>

          {/* Footer Link */}
          <p className="text-center text-xs text-[#8A8D93] pt-2 border-t border-[#27272A]">
            Don&apos;t have an account?{' '}
            <Link
              to={ROUTES.REGISTER}
              state={location.state}
              className="text-[#C8102E] font-semibold hover:text-[#E01536] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}

export default LoginPage;
