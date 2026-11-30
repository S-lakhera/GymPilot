import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  UserPlus,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
  Phone,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import { ROUTES } from '../../utils/constants.js';
import { registerSchema } from '../../schemas/authSchemas.js';
import { mapServerErrorsToForm } from '../../utils/formErrorUtils.js';
import { Button } from '../../components/ui/button.jsx';
import { Input } from '../../components/ui/input.jsx';
import { Field, FieldLabel, FieldError } from '../../components/ui/field.jsx';
import { BrandLogo } from '../../components/common/BrandLogo.jsx';
import { LandingHeroBackdrop } from '../../components/auth/LandingHeroBackdrop.jsx';
import { createMotionContext } from '../../utils/gsapConfig.js';

/**
 * Public Member Registration Modal Page.
 * Renders a centered floating glass card over the blurred hero backdrop,
 * supports Escape / backdrop click / X dismissal to `/`, and segmented Sign In / Sign Up switching.
 *
 * @returns {JSX.Element}
 */
export function RegisterPage() {
  const { register: registerUser, cancelPendingAuth } = useAuth();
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
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      phone: '',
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
      const user = await registerUser(data);
      if (coldStartTimeoutRef.current) clearTimeout(coldStartTimeoutRef.current);
      if (!user || !isMountedRef.current || submissionId !== submissionIdRef.current) {
        return;
      }

      const greeting = `Welcome to GymForge, ${user.firstName}!`;
      setSuccessMsg(`${greeting} Opening your dashboard...`);
      showToast({
        type: 'success',
        eyebrow: 'VERIFIED',
        message: 'Athlete profile forged. Your account is active.',
      });

      navTimeoutRef.current = setTimeout(() => {
        if (!isMountedRef.current || submissionId !== submissionIdRef.current) return;
        navigate(ROUTES.DASHBOARD, { replace: true });
      }, 400);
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
      if (isNetworkErr) {
        showToast({
          type: 'danger',
          eyebrow: 'ACTION FAILED',
          message: 'Connection interrupted. Unable to sync with GymForge servers.',
        });
      }
    }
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
          aria-labelledby="register-modal-title"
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
              id="register-modal-title"
              className="text-3xl font-bold font-display uppercase tracking-normal text-[#F4F4F5]"
            >
              Join GymForge
            </h1>
            <p className="text-xs text-[#8A8D93]">
              Create your athlete profile to unlock passes, workouts, and floor access.
            </p>
          </div>

          {/* Segmented Mode Switcher */}
          <div className="bg-[#0B0B0C] p-1 rounded-lg border border-[#27272A] grid grid-cols-2 gap-1 text-xs font-semibold">
            <Link
              to={ROUTES.LOGIN}
              state={location.state}
              className="py-2 rounded-md text-[#8A8D93] hover:text-[#F4F4F5] text-center transition-colors"
            >
              Sign In
            </Link>
            <span
              aria-current="page"
              className="py-2 rounded-md bg-[#1E1E22] border border-[#27272A] text-[#F4F4F5] text-center shadow-sm"
            >
              Sign Up
            </span>
          </div>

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

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel htmlFor="register-firstName" required>
                  First Name
                </FieldLabel>
                <Input
                  id="register-firstName"
                  type="text"
                  autoComplete="given-name"
                  aria-required="true"
                  aria-describedby={errors.firstName ? 'register-firstName-error' : undefined}
                  startIcon={User}
                  hasError={Boolean(errors.firstName)}
                  placeholder="Vikram"
                  {...register('firstName')}
                />
                <FieldError id="register-firstName-error" error={errors.firstName} />
              </Field>

              <Field>
                <FieldLabel htmlFor="register-lastName" required>
                  Last Name
                </FieldLabel>
                <Input
                  id="register-lastName"
                  type="text"
                  autoComplete="family-name"
                  aria-required="true"
                  aria-describedby={errors.lastName ? 'register-lastName-error' : undefined}
                  hasError={Boolean(errors.lastName)}
                  placeholder="Malhotra"
                  {...register('lastName')}
                />
                <FieldError id="register-lastName-error" error={errors.lastName} />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="register-email" required>
                Email Address
              </FieldLabel>
              <Input
                id="register-email"
                type="email"
                autoComplete="email"
                aria-required="true"
                aria-describedby={errors.email ? 'register-email-error' : undefined}
                startIcon={Mail}
                hasError={Boolean(errors.email)}
                placeholder="vikram.m@example.com"
                {...register('email')}
              />
              <FieldError id="register-email-error" error={errors.email} />
            </Field>

            <Field>
              <FieldLabel htmlFor="register-password" required>
                Password
              </FieldLabel>
              <Input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                aria-required="true"
                aria-describedby={errors.password ? 'register-password-error' : undefined}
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
              <FieldError id="register-password-error" error={errors.password} />
            </Field>

            <Field>
              <FieldLabel htmlFor="register-phone">
                Phone Number <span className="text-[#8A8D93] font-normal text-[11px] normal-case">(Optional)</span>
              </FieldLabel>
              <Input
                id="register-phone"
                type="tel"
                autoComplete="tel"
                aria-describedby={errors.phone ? 'register-phone-error' : undefined}
                startIcon={Phone}
                hasError={Boolean(errors.phone)}
                placeholder="+91-9876543210"
                {...register('phone')}
              />
              <FieldError id="register-phone-error" error={errors.phone} />
            </Field>

            <Button
              type="submit"
              isLoading={isSubmitting}
              className="w-full py-2.5 text-sm mt-1"
            >
              <UserPlus className="w-4 h-4" />
              {isSubmitting ? 'Creating Account...' : 'Complete Registration'}
            </Button>
          </form>

          {/* Footer */}
          <p className="text-center text-xs text-[#8A8D93] pt-2 border-t border-[#27272A]">
            Already registered?{' '}
            <Link
              to={ROUTES.LOGIN}
              state={location.state}
              className="text-[#C8102E] font-semibold hover:text-[#E01536] hover:underline"
            >
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}

export default RegisterPage;
