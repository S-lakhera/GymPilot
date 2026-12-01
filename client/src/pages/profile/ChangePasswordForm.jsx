import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Lock,
  Eye,
  EyeOff,
  KeyRound,
  ShieldAlert,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import { authApi } from '../../api/authApi.js';
import { ROUTES } from '../../utils/constants.js';
import { changePasswordSchema } from '../../schemas/authSchemas.js';
import { mapServerErrorsToForm } from '../../utils/formErrorUtils.js';
import { Input } from '../../components/ui/input.jsx';
import { Field, FieldLabel, FieldDescription, FieldError } from '../../components/ui/field.jsx';
import {
  DOSSIER_CARD_CLASS,
  DOSSIER_EYEBROW_CLASS,
  DOSSIER_SAVE_BTN_CLASS,
  getDossierInputClass,
} from './dossierStyles.js';

/**
 * Change Password Form Component.
 * Validates new password with confirmation, enforces session termination semantics,
 * clears local session in AuthContext, and immediately redirects to /login.
 *
 * @returns {JSX.Element}
 */
export function ChangePasswordForm() {
  const { clearLocalSession } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    mode: 'onBlur',
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  /**
   * Submits password change request.
   * Excludes confirmPassword from API request body.
   *
   * @param {{ currentPassword: string, newPassword: string }} data
   */
  const onSubmit = async ({ currentPassword, newPassword }) => {
    try {
      await authApi.changePassword({ currentPassword, newPassword });

      // Local session termination without redundant API logout call
      clearLocalSession();

      showToast({
        type: 'success',
        eyebrow: 'SECURITY',
        message: 'Credentials updated. Sign in with your new password.',
      });

      // Immediate graceful navigation to login page
      navigate(ROUTES.LOGIN, {
        replace: true,
        state: { notice: 'Password changed successfully. Please log in again.' },
      });
    } catch (err) {
      mapServerErrorsToForm(err, setError);
    }
  };

  return (
    <div data-dossier-card className={DOSSIER_CARD_CLASS}>
      <div className="mb-5">
        <p className={DOSSIER_EYEBROW_CLASS}>04 // SECURITY CREDENTIALS</p>
        <div className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-[#E01536]" />
          <h3 className="text-base font-semibold text-[#F4F4F5]">Change Password</h3>
        </div>
        <p className="text-xs text-[#8A8D93] mt-0.5">
          Update your account password. For your security, changing your password revokes all active refresh sessions.
        </p>
      </div>
      <div>
        {/* Session Invalidation Warning Banner */}
        <div className="mb-5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <p>
            When you change your password, your active session on this device will be terminated,
            and you will need to sign in again with your new credentials.
          </p>
        </div>

        {/* Server Error Alert */}
        {errors.root?.server && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2 animate-slide-in">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errors.root.server.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Field>
            <FieldLabel htmlFor="pwd-current" required>
              Current Password
            </FieldLabel>
            <Input
              id="pwd-current"
              type={showCurrentPassword ? 'text' : 'password'}
              autoComplete="current-password"
              aria-required="true"
              disabled={isSubmitting}
              aria-describedby={errors.currentPassword ? 'pwd-current-error' : undefined}
              startIcon={Lock}
              hasError={Boolean(errors.currentPassword)}
              className={getDossierInputClass(Boolean(errors.currentPassword))}
              placeholder="••••••••"
              endSlot={
                <button
                  type="button"
                  aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                  className="text-[#8A8D93] hover:text-[#F4F4F5] transition-colors cursor-pointer p-1 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E]/60"
                >
                  {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              {...register('currentPassword')}
            />
            <FieldError id="pwd-current-error" error={errors.currentPassword} />
          </Field>

          <Field>
            <FieldLabel htmlFor="pwd-new" required>
              New Password
            </FieldLabel>
            <Input
              id="pwd-new"
              type={showNewPassword ? 'text' : 'password'}
              autoComplete="new-password"
              aria-required="true"
              disabled={isSubmitting}
              aria-describedby={errors.newPassword ? 'pwd-new-error' : undefined}
              startIcon={Lock}
              hasError={Boolean(errors.newPassword)}
              className={getDossierInputClass(Boolean(errors.newPassword))}
              placeholder="Minimum 6 characters"
              endSlot={
                <button
                  type="button"
                  aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  className="text-[#8A8D93] hover:text-[#F4F4F5] transition-colors cursor-pointer p-1 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E]/60"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              {...register('newPassword')}
            />
            <FieldDescription>
              Must be at least 6 characters long.
            </FieldDescription>
            <FieldError id="pwd-new-error" error={errors.newPassword} />
          </Field>

          <Field>
            <FieldLabel htmlFor="pwd-confirm" required>
              Confirm New Password
            </FieldLabel>
            <Input
              id="pwd-confirm"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              aria-required="true"
              disabled={isSubmitting}
              aria-describedby={errors.confirmPassword ? 'pwd-confirm-error' : undefined}
              startIcon={Lock}
              hasError={Boolean(errors.confirmPassword)}
              className={getDossierInputClass(Boolean(errors.confirmPassword))}
              placeholder="Re-enter new password"
              endSlot={
                <button
                  type="button"
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="text-[#8A8D93] hover:text-[#F4F4F5] transition-colors cursor-pointer p-1 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E]/60"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              {...register('confirmPassword')}
            />
            <FieldError id="pwd-confirm-error" error={errors.confirmPassword} />
          </Field>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full ${DOSSIER_SAVE_BTN_CLASS}`}
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
              {isSubmitting ? 'Updating Password...' : 'Update Password & Re-authenticate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ChangePasswordForm;
