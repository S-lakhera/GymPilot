import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Save,
  RotateCcw,
  AlertCircle,
  Briefcase,
  ShieldCheck,
  Loader2,
  Lock,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import { userApi } from '../../api/userApi.js';
import { trainerApi } from '../../api/trainerApi.js';
import { trainerProfileSchema } from '../../schemas/profileSchemas.js';
import { mapServerErrorsToForm } from '../../utils/formErrorUtils.js';
import { formatCurrency } from '../../utils/formatters.js';
import { Button } from '../../components/ui/button.jsx';
import { Input } from '../../components/ui/input.jsx';
import { Textarea } from '../../components/ui/textarea.jsx';
import { Field, FieldLabel, FieldDescription, FieldError } from '../../components/ui/field.jsx';
import {
  DOSSIER_CARD_CLASS,
  DOSSIER_EYEBROW_CLASS,
  DOSSIER_IMMUTABLE_INPUT_CLASS,
  DOSSIER_CANCEL_BTN_CLASS,
  DOSSIER_SAVE_BTN_CLASS,
  getDossierInputClass,
} from './dossierStyles.js';

/**
 * Trainer Profile Form Component.
 * Enables authenticated trainers to manage personal and professional info.
 * Resolves trainer ID strictly from authenticated user.id.
 * Salary and active status are read-only and explicitly guarded.
 *
 * @returns {JSX.Element}
 */
export function TrainerProfileForm() {
  const { user, updateUserProfile } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [readOnlySalary, setReadOnlySalary] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(trainerProfileSchema),
    mode: 'onBlur',
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      specialization: '',
      experienceYears: '',
      certification: '',
      bio: '',
    },
  });

  useEffect(() => {
    let isMounted = true;

    async function loadTrainerProfile() {
      setLoading(true);
      setFetchError(null);
      try {
        const data = await userApi.getProfile();
        if (isMounted) {
          updateUserProfile(data);
          const u = data.user || {};
          const p = data.profile || {};
          setReadOnlySalary(p.monthly_salary || p.monthlySalary || null);
          reset({
            firstName: u.firstName || '',
            lastName: u.lastName || '',
            phone: u.phone || '',
            specialization: p.specialization || '',
            experienceYears: p.experience_years ?? p.experienceYears ?? '',
            certification: p.certification || '',
            bio: p.bio || '',
          });
        }
      } catch (err) {
        if (isMounted) {
          setFetchError(err.message || 'Failed to load trainer profile details.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadTrainerProfile();
    return () => {
      isMounted = false;
    };
  }, [reset, updateUserProfile]);

  /**
   * Submits trainer profile update using authenticated user.id.
   *
   * @param {Object} formData
   */
  const onSubmit = async (formData) => {
    if (!user?.id) {
      setError('root.server', { message: 'Authenticated user identifier missing.' });
      return;
    }

    try {
      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phone: formData.phone.trim(),
        specialization: formData.specialization.trim(),
        experienceYears:
          formData.experienceYears !== undefined
            ? formData.experienceYears
            : undefined,
        certification:
          formData.certification !== undefined
            ? formData.certification.trim()
            : undefined,
        bio: formData.bio !== undefined ? formData.bio.trim() : undefined,
      };

      const result = await trainerApi.updateTrainerProfile(user.id, payload);
      updateUserProfile(result);
      reset(formData);

      showToast({
        type: 'success',
        eyebrow: 'VERIFIED',
        message: 'Athlete dossier updated.',
        description: 'Trainer credentials synced across roster.',
      });
    } catch (err) {
      mapServerErrorsToForm(err, setError);
    }
  };

  if (loading) {
    return (
      <div data-dossier-card className="bg-[#141416] border border-[#27272A] rounded-2xl p-12 flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-[#E01536] animate-spin" />
        <p className="text-sm text-[#8A8D93] font-medium">Loading trainer profile...</p>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div data-dossier-card className="bg-[#141416] border border-rose-500/30 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-3 text-rose-400">
          <AlertCircle className="w-5 h-5" />
          <h3 className="font-semibold text-sm">Failed to load profile details</h3>
        </div>
        <p className="text-xs text-[#8A8D93]">{fetchError}</p>
        <Button size="sm" variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {/* Root Server Error Alert */}
      {errors.root?.server && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2 animate-slide-in">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errors.root.server.message}</span>
        </div>
      )}

      {/* Personal Identity Card */}
      <div data-dossier-card className={DOSSIER_CARD_CLASS}>
        <div className="mb-5">
          <p className={DOSSIER_EYEBROW_CLASS}>01 // PERSONAL IDENTITY</p>
          <h3 className="text-base font-semibold text-[#F4F4F5]">Personal Information</h3>
          <p className="text-xs text-[#8A8D93] mt-0.5">Contact information displayed across trainer directories.</p>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor="trainer-firstName" required>
                First Name
              </FieldLabel>
              <Input
                id="trainer-firstName"
                type="text"
                aria-required="true"
                disabled={isSubmitting}
                aria-describedby={errors.firstName ? 'trainer-firstName-error' : undefined}
                hasError={Boolean(errors.firstName)}
                className={getDossierInputClass(Boolean(errors.firstName))}
                placeholder="Alex"
                {...register('firstName')}
              />
              <FieldError id="trainer-firstName-error" error={errors.firstName} />
            </Field>

            <Field>
              <FieldLabel htmlFor="trainer-lastName" required>
                Last Name
              </FieldLabel>
              <Input
                id="trainer-lastName"
                type="text"
                aria-required="true"
                disabled={isSubmitting}
                aria-describedby={errors.lastName ? 'trainer-lastName-error' : undefined}
                hasError={Boolean(errors.lastName)}
                className={getDossierInputClass(Boolean(errors.lastName))}
                placeholder="Morgan"
                {...register('lastName')}
              />
              <FieldError id="trainer-lastName-error" error={errors.lastName} />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor="trainer-email">
                Email Address <span className="text-[#8A8D93] font-normal text-[11px] inline-flex items-center gap-1"><Lock className="w-3.5 h-3.5 text-[#8A8D93]" />(IMMUTABLE)</span>
              </FieldLabel>
              <Input
                id="trainer-email"
                type="email"
                disabled
                startIcon={Lock}
                value={user?.email || ''}
                className={DOSSIER_IMMUTABLE_INPUT_CLASS}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="trainer-phone" required>
                Phone Number
              </FieldLabel>
              <Input
                id="trainer-phone"
                type="tel"
                aria-required="true"
                disabled={isSubmitting}
                aria-describedby={errors.phone ? 'trainer-phone-error' : undefined}
                hasError={Boolean(errors.phone)}
                className={getDossierInputClass(Boolean(errors.phone))}
                placeholder="+91-9876543210"
                {...register('phone')}
              />
              <FieldError id="trainer-phone-error" error={errors.phone} />
            </Field>
          </div>
        </div>
      </div>

      {/* Professional Training Specs Card */}
      <div data-dossier-card className={DOSSIER_CARD_CLASS}>
        <div className="mb-5">
          <p className={DOSSIER_EYEBROW_CLASS}>02 // PROFESSIONAL QUALIFICATIONS</p>
          <div className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-[#E01536]" />
            <h3 className="text-base font-semibold text-[#F4F4F5]">Professional Qualifications</h3>
          </div>
          <p className="text-xs text-[#8A8D93] mt-0.5">Your specialization, coaching experience, and bio.</p>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor="trainer-specialization" required>
                Specialization
              </FieldLabel>
              <Input
                id="trainer-specialization"
                type="text"
                aria-required="true"
                disabled={isSubmitting}
                aria-describedby={errors.specialization ? 'trainer-specialization-error' : undefined}
                hasError={Boolean(errors.specialization)}
                className={getDossierInputClass(Boolean(errors.specialization))}
                placeholder="e.g. Strength & Conditioning, CrossFit, HIIT"
                {...register('specialization')}
              />
              <FieldError id="trainer-specialization-error" error={errors.specialization} />
            </Field>

            <Field>
              <FieldLabel htmlFor="trainer-experienceYears">
                Years of Experience
              </FieldLabel>
              <Input
                id="trainer-experienceYears"
                type="number"
                min="0"
                max="70"
                disabled={isSubmitting}
                aria-describedby={errors.experienceYears ? 'trainer-experienceYears-error' : undefined}
                hasError={Boolean(errors.experienceYears)}
                className={getDossierInputClass(Boolean(errors.experienceYears))}
                placeholder="5"
                {...register('experienceYears')}
              />
              <FieldError id="trainer-experienceYears-error" error={errors.experienceYears} />
            </Field>
          </div>

          <Field>
            <FieldLabel htmlFor="trainer-certification">
              Certifications & Credentials
            </FieldLabel>
            <Input
              id="trainer-certification"
              type="text"
              disabled={isSubmitting}
              aria-describedby={errors.certification ? 'trainer-certification-error' : undefined}
              hasError={Boolean(errors.certification)}
              className={getDossierInputClass(Boolean(errors.certification))}
              placeholder="e.g. ACE Certified Personal Trainer, CSCS, CPR/AED"
              {...register('certification')}
            />
            <FieldError id="trainer-certification-error" error={errors.certification} />
          </Field>

          <Field>
            <FieldLabel htmlFor="trainer-bio">Professional Bio</FieldLabel>
            <Textarea
              id="trainer-bio"
              rows={3}
              disabled={isSubmitting}
              aria-describedby={errors.bio ? 'trainer-bio-error' : undefined}
              hasError={Boolean(errors.bio)}
              className={getDossierInputClass(Boolean(errors.bio))}
              placeholder="Brief summary of your fitness philosophy, background, and training achievements..."
              {...register('bio')}
            />
            <FieldError id="trainer-bio-error" error={errors.bio} />
          </Field>
        </div>
      </div>

      {/* Read-Only Employment Information Card */}
      <div data-dossier-card className={DOSSIER_CARD_CLASS}>
        <div className="mb-5">
          <p className={DOSSIER_EYEBROW_CLASS}>03 // EMPLOYMENT STATUS</p>
          <div className="flex items-center gap-2 text-[#F4F4F5]">
            <ShieldCheck className="w-5 h-5 text-[#E01536]" />
            <h3 className="text-base font-semibold text-[#F4F4F5]">Administrative Employment Status</h3>
          </div>
          <p className="text-xs text-[#8A8D93] mt-0.5">
            Salary, compensation, and staff active status can only be modified by a gym administrator.
          </p>
        </div>
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#0B0B0C] border border-[#27272A] flex items-center justify-between">
              <span className="text-[#8A8D93]">Monthly Salary</span>
              <span className="font-semibold text-[#F4F4F5]">
                {readOnlySalary ? formatCurrency(readOnlySalary) : 'Confidential / Hourly'}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0B0B0C] border border-[#27272A] flex items-center justify-between">
              <span className="text-[#8A8D93]">Staff Account Status</span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                Active Staff
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Form Action Bar with Dirty State Tracking */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          disabled={!isDirty || isSubmitting}
          onClick={() => reset()}
          className={DOSSIER_CANCEL_BTN_CLASS}
        >
          <RotateCcw className="w-4 h-4" />
          Cancel Changes
        </button>

        <button
          type="submit"
          disabled={!isDirty || isSubmitting}
          className={DOSSIER_SAVE_BTN_CLASS}
        >
          {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isSubmitting ? 'Saving Profile...' : 'Save Profile'}
        </button>
      </div>
    </form>
  );
}

export default TrainerProfileForm;
