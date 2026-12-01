import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Save,
  RotateCcw,
  AlertCircle,
  Loader2,
  KeyRound,
  Lock,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import { userApi } from '../../api/userApi.js';
import { adminProfileSchema } from '../../schemas/profileSchemas.js';
import { mapServerErrorsToForm } from '../../utils/formErrorUtils.js';
import { Button } from '../../components/ui/button.jsx';
import { Input } from '../../components/ui/input.jsx';
import { Field, FieldLabel, FieldError } from '../../components/ui/field.jsx';
import {
  DOSSIER_CARD_CLASS,
  DOSSIER_EYEBROW_CLASS,
  DOSSIER_IMMUTABLE_INPUT_CLASS,
  DOSSIER_CANCEL_BTN_CLASS,
  DOSSIER_SAVE_BTN_CLASS,
  getDossierInputClass,
} from './dossierStyles.js';

/**
 * Admin Profile Form Component.
 * Allows administrators to update personal contact information.
 * Displays system administrative scope details without fabricating unsupported fields.
 *
 * @returns {JSX.Element}
 */
export function AdminProfileForm() {
  const { user, updateUserProfile } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(adminProfileSchema),
    mode: 'onBlur',
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
    },
  });

  useEffect(() => {
    let isMounted = true;

    async function loadAdminProfile() {
      setLoading(true);
      setFetchError(null);
      try {
        const data = await userApi.getProfile();
        if (isMounted) {
          updateUserProfile(data);
          const u = data.user || {};
          reset({
            firstName: u.firstName || '',
            lastName: u.lastName || '',
            phone: u.phone || '',
          });
        }
      } catch (err) {
        if (isMounted) {
          setFetchError(err.message || 'Failed to load administrator details.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadAdminProfile();
    return () => {
      isMounted = false;
    };
  }, [reset, updateUserProfile]);

  /**
   * Submits administrator personal information update.
   *
   * @param {Object} formData
   */
  const onSubmit = async (formData) => {
    try {
      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phone: formData.phone !== undefined ? formData.phone.trim() : undefined,
      };

      const result = await userApi.updateProfile(payload);
      updateUserProfile(result);
      reset(formData);

      showToast({
        type: 'success',
        eyebrow: 'VERIFIED',
        message: 'Athlete dossier updated.',
        description: 'Administrator contact details saved.',
      });
    } catch (err) {
      mapServerErrorsToForm(err, setError);
    }
  };

  if (loading) {
    return (
      <div data-dossier-card className="bg-[#141416] border border-[#27272A] rounded-2xl p-12 flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-[#E01536] animate-spin" />
        <p className="text-sm text-[#8A8D93] font-medium">Loading administrator profile...</p>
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

      {/* Personal Contact Details Card */}
      <div data-dossier-card className={DOSSIER_CARD_CLASS}>
        <div className="mb-5">
          <p className={DOSSIER_EYEBROW_CLASS}>01 // PERSONAL IDENTITY</p>
          <h3 className="text-base font-semibold text-[#F4F4F5]">Personal Information</h3>
          <p className="text-xs text-[#8A8D93] mt-0.5">Contact information associated with your administrator account.</p>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor="admin-firstName" required>
                First Name
              </FieldLabel>
              <Input
                id="admin-firstName"
                type="text"
                aria-required="true"
                disabled={isSubmitting}
                aria-describedby={errors.firstName ? 'admin-firstName-error' : undefined}
                hasError={Boolean(errors.firstName)}
                className={getDossierInputClass(Boolean(errors.firstName))}
                placeholder="Admin"
                {...register('firstName')}
              />
              <FieldError id="admin-firstName-error" error={errors.firstName} />
            </Field>

            <Field>
              <FieldLabel htmlFor="admin-lastName" required>
                Last Name
              </FieldLabel>
              <Input
                id="admin-lastName"
                type="text"
                aria-required="true"
                disabled={isSubmitting}
                aria-describedby={errors.lastName ? 'admin-lastName-error' : undefined}
                hasError={Boolean(errors.lastName)}
                className={getDossierInputClass(Boolean(errors.lastName))}
                placeholder="User"
                {...register('lastName')}
              />
              <FieldError id="admin-lastName-error" error={errors.lastName} />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor="admin-email">
                Email Address <span className="inline-flex items-center gap-1 text-[#8A8D93] font-normal text-[11px]"><Lock className="w-3.5 h-3.5 text-[#8A8D93]" />(IMMUTABLE)</span>
              </FieldLabel>
              <Input
                id="admin-email"
                type="email"
                disabled
                startIcon={Lock}
                value={user?.email || ''}
                className={DOSSIER_IMMUTABLE_INPUT_CLASS}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="admin-phone">Phone Number</FieldLabel>
              <Input
                id="admin-phone"
                type="tel"
                disabled={isSubmitting}
                aria-describedby={errors.phone ? 'admin-phone-error' : undefined}
                hasError={Boolean(errors.phone)}
                className={getDossierInputClass(Boolean(errors.phone))}
                placeholder="+91-9999999999"
                {...register('phone')}
              />
              <FieldError id="admin-phone-error" error={errors.phone} />
            </Field>
          </div>
        </div>
      </div>

      {/* Administrative Scope Card */}
      <div data-dossier-card className={DOSSIER_CARD_CLASS}>
        <div className="mb-5">
          <p className={DOSSIER_EYEBROW_CLASS}>02 // ADMINISTRATIVE ACCESS</p>
          <div className="flex items-center gap-2 text-[#F4F4F5]">
            <KeyRound className="w-5 h-5 text-[#E01536]" />
            <h3 className="text-base font-semibold text-[#F4F4F5]">Administrative Access Level</h3>
          </div>
          <p className="text-xs text-[#8A8D93] mt-0.5">
            System administration scope and permissions.
          </p>
        </div>
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#0B0B0C] border border-[#27272A] flex items-center justify-between">
              <span className="text-[#8A8D93]">Security Scope</span>
              <span className="font-semibold text-[#E01536]">
                Full System Access
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0B0B0C] border border-[#27272A] flex items-center justify-between">
              <span className="text-[#8A8D93]">Account Status</span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                Active Administrator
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

export default AdminProfileForm;
