import React, { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { discountFormSchema } from "../../schemas/discountSchemas.js";
import { useNetworkStatus } from "../../hooks/useNetworkStatus.js";

/**
 * Modal form for creating and updating promotional discount coupons.
 *
 * @param {{
 *   isOpen: boolean,
 *   onClose: () => void,
 *   onSubmit: (data: Object) => Promise<void>,
 *   discountToEdit: Object|null,
 *   submitting?: boolean,
 *   error?: string|null
 * }} props
 */
export function DiscountFormModal({
  isOpen,
  onClose,
  onSubmit,
  discountToEdit = null,
  submitting = false,
  error = null,
}) {
  const previouslyFocusedElementRef = useRef(null);
  const dialogRef = useRef(null);
  const { isOnline } = useNetworkStatus();
  const isEditing = Boolean(discountToEdit);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(discountFormSchema),
    defaultValues: {
      code: "",
      name: "",
      description: "",
      discountType: "PERCENTAGE",
      discountValue: 20,
      maxDiscountAmount: 500,
      minPurchaseAmount: 1000,
      startDate: new Date().toISOString().slice(0, 10),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      usageLimit: 100,
      isActive: true,
    },
  });

  const selectedType = watch("discountType");

  const wasOpenRef = useRef(false);

  // Form initialization & focus lifecycle effect
  useEffect(() => {
    if (isOpen) {
      if (!wasOpenRef.current) {
        previouslyFocusedElementRef.current = document.activeElement;
        setTimeout(() => {
          const firstInput = dialogRef.current?.querySelector("input:not([disabled])");
          if (firstInput) {
            firstInput.focus();
          } else {
            dialogRef.current?.focus();
          }
        }, 0);
      }

      if (discountToEdit) {
        reset({
          code: discountToEdit.code || "",
          name: discountToEdit.name || "",
          description: discountToEdit.description || "",
          discountType: discountToEdit.discount_type || "PERCENTAGE",
          discountValue: Number(discountToEdit.discount_value) || 0,
          maxDiscountAmount: discountToEdit.max_discount_amount
            ? Number(discountToEdit.max_discount_amount)
            : null,
          minPurchaseAmount: Number(discountToEdit.min_purchase_amount) || 0,
          startDate: discountToEdit.start_date
            ? String(discountToEdit.start_date).slice(0, 10)
            : new Date().toISOString().slice(0, 10),
          endDate: discountToEdit.end_date
            ? String(discountToEdit.end_date).slice(0, 10)
            : new Date().toISOString().slice(0, 10),
          usageLimit: discountToEdit.usage_limit
            ? Number(discountToEdit.usage_limit)
            : null,
          isActive: Boolean(discountToEdit.is_active),
        });
      } else {
        reset({
          code: "",
          name: "",
          description: "",
          discountType: "PERCENTAGE",
          discountValue: 20,
          maxDiscountAmount: 500,
          minPurchaseAmount: 1000,
          startDate: new Date().toISOString().slice(0, 10),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
          usageLimit: 100,
          isActive: true,
        });
      }
    }
    wasOpenRef.current = isOpen;

    if (!isOpen && previouslyFocusedElementRef.current) {
      if (typeof previouslyFocusedElementRef.current.focus === "function") {
        previouslyFocusedElementRef.current.focus();
      }
      previouslyFocusedElementRef.current = null;
    }
  }, [isOpen, discountToEdit, reset]);

  // Unmount cleanup to guarantee focus restoration
  useEffect(() => {
    return () => {
      if (previouslyFocusedElementRef.current) {
        if (typeof previouslyFocusedElementRef.current.focus === "function") {
          previouslyFocusedElementRef.current.focus();
        }
        previouslyFocusedElementRef.current = null;
      }
    };
  }, []);

  // When submitting, keep focus inside dialog
  useEffect(() => {
    if (submitting && dialogRef.current) {
      dialogRef.current.focus();
    }
  }, [submitting]);

  // Separate Escape-key and Tab-trap listener
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length || submitting) {
          e.preventDefault();
          dialogRef.current.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            document.activeElement === dialogRef.current
          ) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (
            document.activeElement === last ||
            document.activeElement === dialogRef.current
          ) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="discount-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#141416] border border-[#27272A] rounded-2xl shadow-2xl p-6 relative focus:outline-none"
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#27272A]">
          <div>
            <h2 id="discount-modal-title" className="text-lg font-bold text-[#F4F4F5] font-display uppercase tracking-[0.025em]">
              {isEditing ? "Edit Promotional Coupon" : "Create Promotional Coupon"}
            </h2>
            <p className="text-xs text-[#8A8D93]">
              Configure discount mechanics, ceiling caps, and validity duration.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="text-[#8A8D93] hover:text-[#F4F4F5] text-lg leading-none p-1 rounded hover:bg-[#1E1E22]"
          >
            ×
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium"
          >
            {typeof error === "string" ? error : error.message || "Failed to save discount coupon."}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4 text-xs">
          {/* Code & Name Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[#F4F4F5] font-medium mb-1">Coupon Code *</label>
              <input
                type="text"
                disabled={isEditing}
                {...register("code")}
                placeholder="e.g. SUMMER25"
                className={`w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2 text-[#F4F4F5] uppercase font-mono placeholder-[#8A8D93] focus:outline-none focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E] ${
                  isEditing ? "opacity-60 cursor-not-allowed bg-[#0B0B0C]" : ""
                }`}
              />
              {errors.code && (
                <p className="mt-1 text-rose-400 text-[11px]">{errors.code.message}</p>
              )}
            </div>

            <div>
              <label className="block text-[#F4F4F5] font-medium mb-1">Coupon Name *</label>
              <input
                type="text"
                {...register("name")}
                placeholder="e.g. Summer Fitness Kickoff"
                className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2 text-[#F4F4F5] placeholder-[#8A8D93] focus:outline-none focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E]"
              />
              {errors.name && (
                <p className="mt-1 text-rose-400 text-[11px]">{errors.name.message}</p>
              )}
            </div>
          </div>

          {/* Discount Type & Value Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[#F4F4F5] font-medium mb-1">Discount Type *</label>
              <select
                {...register("discountType")}
                className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2 text-[#F4F4F5] focus:outline-none focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E]"
              >
                <option value="PERCENTAGE">PERCENTAGE (%)</option>
                <option value="FIXED">FIXED (₹ INR)</option>
              </select>
              {errors.discountType && (
                <p className="mt-1 text-rose-400 text-[11px]">{errors.discountType.message}</p>
              )}
            </div>

            <div>
              <label className="block text-[#F4F4F5] font-medium mb-1">
                {selectedType === "PERCENTAGE" ? "Percentage Off (%) *" : "Fixed Amount Off (₹) *"}
              </label>
              <input
                type="number"
                step="any"
                {...register("discountValue")}
                placeholder={selectedType === "PERCENTAGE" ? "20" : "500"}
                className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2 text-[#F4F4F5] focus:outline-none focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E]"
              />
              {errors.discountValue && (
                <p className="mt-1 text-rose-400 text-[11px]">{errors.discountValue.message}</p>
              )}
            </div>
          </div>

          {/* Max Cap (if percentage) & Min Purchase Row */}
          <div className="grid grid-cols-2 gap-4">
            {selectedType === "PERCENTAGE" && (
              <div>
                <label className="block text-[#F4F4F5] font-medium mb-1">Max Discount Cap (₹)</label>
                <input
                  type="number"
                  step="any"
                  {...register("maxDiscountAmount")}
                  placeholder="e.g. 500 (blank for unlimited)"
                  className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2 text-[#F4F4F5] focus:outline-none focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E]"
                />
                {errors.maxDiscountAmount && (
                  <p className="mt-1 text-rose-400 text-[11px]">{errors.maxDiscountAmount.message}</p>
                )}
              </div>
            )}

            <div className={selectedType !== "PERCENTAGE" ? "col-span-2" : ""}>
              <label className="block text-[#F4F4F5] font-medium mb-1">Min Purchase Amount (₹)</label>
              <input
                type="number"
                step="any"
                {...register("minPurchaseAmount")}
                placeholder="0"
                className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2 text-[#F4F4F5] focus:outline-none focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E]"
              />
              {errors.minPurchaseAmount && (
                <p className="mt-1 text-rose-400 text-[11px]">{errors.minPurchaseAmount.message}</p>
              )}
            </div>
          </div>

          {/* Start Date & End Date Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[#F4F4F5] font-medium mb-1">Start Date *</label>
              <input
                type="date"
                {...register("startDate")}
                className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2 text-[#F4F4F5] focus:outline-none focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E]"
              />
              {errors.startDate && (
                <p className="mt-1 text-rose-400 text-[11px]">{errors.startDate.message}</p>
              )}
            </div>

            <div>
              <label className="block text-[#F4F4F5] font-medium mb-1">End Date *</label>
              <input
                type="date"
                {...register("endDate")}
                className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2 text-[#F4F4F5] focus:outline-none focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E]"
              />
              {errors.endDate && (
                <p className="mt-1 text-rose-400 text-[11px]">{errors.endDate.message}</p>
              )}
            </div>
          </div>

          {/* Usage Limit */}
          <div>
            <label className="block text-[#F4F4F5] font-medium mb-1">Total Usage Limit (Claims)</label>
            <input
              type="number"
              {...register("usageLimit")}
              placeholder="e.g. 100 (leave blank for unlimited)"
              className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2 text-[#F4F4F5] focus:outline-none focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E]"
            />
            {errors.usageLimit && (
              <p className="mt-1 text-rose-400 text-[11px]">{errors.usageLimit.message}</p>
            )}
          </div>

          {/* Active Status */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="discount-is-active"
              {...register("isActive")}
              className="w-4 h-4 rounded bg-[#1E1E22] border-[#27272A] text-[#C8102E] focus:ring-[#C8102E]"
            />
            <label htmlFor="discount-is-active" className="text-[#F4F4F5] font-medium cursor-pointer">
              Active and redeemable at checkout
            </label>
          </div>

          {!isOnline && (
            <p className="text-[11px] text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
              Discount and coupon mutations require an active internet connection.
            </p>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#27272A]">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 rounded-lg text-xs font-medium bg-[#1E1E22] border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !isOnline}
              title={!isOnline ? "Network offline - coupon updates require an internet connection" : undefined}
              className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#C8102E] hover:bg-[#E01536] text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-[#C8102E]/25"
            >
              {submitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{isEditing ? "Save Changes" : "Create Coupon"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

