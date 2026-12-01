import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Save,
  RotateCcw,
  AlertCircle,
  Heart,
  Loader2,
  Lock,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import { userApi } from '../../api/userApi.js';
import { memberProfileSchema } from '../../schemas/profileSchemas.js';
import { mapServerErrorsToForm } from '../../utils/formErrorUtils.js';
import { Button } from '../../components/ui/button.jsx';
import { Input } from '../../components/ui/input.jsx';
import { Select } from '../../components/ui/select.jsx';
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
 * Member Profile Form Component.
 * Supports asynchronous initialization, dirty state tracking,
 * emergency contact pairing, and privacy-first health notes.
 *
 * @returns {JSX.Element}
 */
export function MemberProfileForm() {
  const { user, profile, updateUserProfile } = useAuth();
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
    resolver: zodResolver(memberProfileSchema),
    mode: 'onBlur',
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      dateOfBirth: '',
      gender: '',
      emergencyContactName: '',
      emergencyContactPhone: '',
      healthConditions: '',
    },
  });

  // Asynchronously load and initialize form with existing profile data
  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      setLoading(true);
      setFetchError(null);
      try {
        const data = await userApi.getProfile();
        if (isMounted) {
          updateUserProfile(data);
          const u = data.user || {};
          const p = data.profile || {};
          reset({
            firstName: u.firstName || '',
            lastName: u.lastName || '',
            phone: u.phone || '',
            dateOfBirth: p.date_of_birth ? String(p.date_of_birth).substring(0, 10) : '',
            gender: p.gender || '',
            emergencyContactName: p.emergency_contact_name || '',
            emergencyContactPhone: p.emergency_contact_phone || '',
            healthConditions: p.health_conditions || '',
          });
        }
      } catch (err) {
        if (isMounted) {
          setFetchError(err.message || 'Failed to load member profile details.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProfile();
    return () => {
      isMounted = false;
    };
  }, [reset, updateUserProfile]);

  /**
   * Submits member profile update and syncs AuthContext.
   *
   * @param {Object} formData
   */
  const onSubmit = async (formData) => {
    try {
      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phone: formData.phone !== undefined ? formData.phone.trim() : undefined,
        dateOfBirth: formData.dateOfBirth !== undefined ? formData.dateOfBirth : undefined,
        gender: formData.gender !== undefined ? formData.gender : undefined,
        emergencyContactName:
          formData.emergencyContactName !== undefined
            ? formData.emergencyContactName.trim()
            : undefined,
        emergencyContactPhone:
          formData.emergencyContactPhone !== undefined
            ? formData.emergencyContactPhone.trim()
            : undefined,
        healthConditions:
          formData.healthConditions !== undefined
            ? formData.healthConditions.trim()
            : undefined,
      };

      const result = await userApi.updateProfile(payload);
      updateUserProfile(result);
      reset(formData); // Reset baseline to mark form clean

      showToast({
        type: 'success',
        eyebrow: 'VERIFIED',
        message: 'Athlete dossier updated.',
      });
    } catch (err) {
      mapServerErrorsToForm(err, setError);
    }
  };

  if (loading) {
    return (
      <div data-dossier-card className="bg-[#141416] border border-[#27272A] rounded-2xl p-12 flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-[#E01536] animate-spin" />
        <p className="text-sm text-[#8A8D93] font-medium">Loading member profile...</p>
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
          <p className="text-xs text-[#8A8D93] mt-0.5">Update your basic contact details associated with your account.</p>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor="member-firstName" required>
                First Name
              </FieldLabel>
              <Input
                id="member-firstName"
                type="text"
                aria-required="true"
                disabled={isSubmitting}
                aria-describedby={errors.firstName ? 'member-firstName-error' : undefined}
                hasError={Boolean(errors.firstName)}
                className={getDossierInputClass(Boolean(errors.firstName))}
                placeholder="Vikram"
                {...register('firstName')}
              />
              <FieldError id="member-firstName-error" error={errors.firstName} />
            </Field>

            <Field>
              <FieldLabel htmlFor="member-lastName" required>
                Last Name
              </FieldLabel>
              <Input
                id="member-lastName"
                type="text"
                aria-required="true"
                disabled={isSubmitting}
                aria-describedby={errors.lastName ? 'member-lastName-error' : undefined}
                hasError={Boolean(errors.lastName)}
                className={getDossierInputClass(Boolean(errors.lastName))}
                placeholder="Malhotra"
                {...register('lastName')}
              />
              <FieldError id="member-lastName-error" error={errors.lastName} />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor="member-email">
                Email Address <span className="text-[#8A8D93] font-normal text-[11px] inline-flex items-center gap-1"><Lock className="w-3.5 h-3.5 text-[#8A8D93]" />(IMMUTABLE)</span>
              </FieldLabel>
              <Input
                id="member-email"
                type="email"
                disabled
                startIcon={Lock}
                value={user?.email || ''}
                className={DOSSIER_IMMUTABLE_INPUT_CLASS}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="member-phone">Phone Number</FieldLabel>
              <Input
                id="member-phone"
                type="tel"
                disabled={isSubmitting}
                aria-describedby={errors.phone ? 'member-phone-error' : undefined}
                hasError={Boolean(errors.phone)}
                className={getDossierInputClass(Boolean(errors.phone))}
                placeholder="+91-9876543210"
                {...register('phone')}
              />
              <FieldError id="member-phone-error" error={errors.phone} />
            </Field>
          </div>
        </div>
      </div>

      {/* Member Profile Details Card */}
      <div data-dossier-card className={DOSSIER_CARD_CLASS}>
        <div className="mb-5">
          <p className={DOSSIER_EYEBROW_CLASS}>02 // MEMBERSHIP & FLOOR SAFETY</p>
          <h3 className="text-base font-semibold text-[#F4F4F5]">Membership Details</h3>
          <p className="text-xs text-[#8A8D93] mt-0.5">
            Required for full gym safety records and account completeness.
          </p>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor="member-dob">Date of Birth</FieldLabel>
              <Input
                id="member-dob"
                type="date"
                disabled={isSubmitting}
                aria-describedby={errors.dateOfBirth ? 'member-dob-error' : undefined}
                hasError={Boolean(errors.dateOfBirth)}
                className={getDossierInputClass(Boolean(errors.dateOfBirth))}
                {...register('dateOfBirth')}
              />
              <FieldError id="member-dob-error" error={errors.dateOfBirth} />
            </Field>

            <Field>
              <FieldLabel htmlFor="member-gender">Gender</FieldLabel>
              <Select
                id="member-gender"
                disabled={isSubmitting}
                aria-describedby={errors.gender ? 'member-gender-error' : undefined}
                hasError={Boolean(errors.gender)}
                className={getDossierInputClass(Boolean(errors.gender))}
                {...register('gender')}
              >
                <option value="">Select gender...</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </Select>
              <FieldError id="member-gender-error" error={errors.gender} />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <Field>
              <FieldLabel htmlFor="member-emergencyName">Emergency Contact Name</FieldLabel>
              <Input
                id="member-emergencyName"
                type="text"
                disabled={isSubmitting}
                aria-describedby={errors.emergencyContactName ? 'member-emergencyName-error' : undefined}
                hasError={Boolean(errors.emergencyContactName)}
                className={getDossierInputClass(Boolean(errors.emergencyContactName))}
                placeholder="Parent / Spouse / Guardian"
                {...register('emergencyContactName')}
              />
              <FieldError id="member-emergencyName-error" error={errors.emergencyContactName} />
            </Field>

            <Field>
              <FieldLabel htmlFor="member-emergencyPhone">Emergency Contact Phone</FieldLabel>
              <Input
                id="member-emergencyPhone"
                type="tel"
                disabled={isSubmitting}
                aria-describedby={errors.emergencyContactPhone ? 'member-emergencyPhone-error' : undefined}
                hasError={Boolean(errors.emergencyContactPhone)}
                className={getDossierInputClass(Boolean(errors.emergencyContactPhone))}
                placeholder="+91-9999988888"
                {...register('emergencyContactPhone')}
              />
              <FieldError id="member-emergencyPhone-error" error={errors.emergencyContactPhone} />
            </Field>
          </div>
        </div>
      </div>

      {/* Privacy-First Health Notes Card */}
      <div data-dossier-card className={DOSSIER_CARD_CLASS}>
        <div className="mb-5">
          <p className={DOSSIER_EYEBROW_CLASS}>03 // HEALTH & MEDICAL NOTES</p>
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#E01536]" />
            <h3 className="text-base font-semibold text-[#F4F4F5]">Health Conditions & Medical Notes</h3>
          </div>
          <p className="text-xs text-[#8A8D93] mt-0.5">
            Optional medical notes for health and training considerations. Leave blank if none.
          </p>
        </div>
        <div>
          <Field>
            <FieldLabel htmlFor="member-healthConditions">Medical Notes / Conditions</FieldLabel>
            <Textarea
              id="member-healthConditions"
              disabled={isSubmitting}
              aria-describedby={errors.healthConditions ? 'member-healthConditions-error' : undefined}
              hasError={Boolean(errors.healthConditions)}
              className={getDossierInputClass(Boolean(errors.healthConditions))}
              rows={3}
              placeholder="e.g. Asthma, prior shoulder injury, hypertension, allergies..."
              {...register('healthConditions')}
            />
            <FieldDescription>
              This information is optional and is never shared in public member directories.
            </FieldDescription>
            <FieldError id="member-healthConditions-error" error={errors.healthConditions} />
          </Field>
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
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving Profile...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Profile
            </>
          )}
        </button>
      </div>
    </form>
  );
}

export default MemberProfileForm;
