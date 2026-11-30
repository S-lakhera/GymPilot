import React, { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { planFormSchema } from "../../schemas/planSchemas.js";
import { useNetworkStatus } from "../../hooks/useNetworkStatus.js";

/**
 * Modal form for creating and updating membership plans.
 */
export function PlanFormModal({
  isOpen,
  onClose,
  onSubmit,
  planToEdit = null,
  categories = [],
  submitting = false,
  error = null,
}) {
  const isEditing = Boolean(planToEdit);
  const previouslyFocusedElementRef = useRef(null);
  const dialogRef = useRef(null);
  const wasOpenRef = useRef(false);
  const { isOnline } = useNetworkStatus();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(planFormSchema),
    defaultValues: {
      name: "",
      description: "",
      categoryId: categories[0]?.id || "",
      durationDays: 30,
      price: 1999,
      isActive: true,
    },
  });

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

      if (planToEdit) {
        reset({
          name: planToEdit.name || "",
          description: planToEdit.description || "",
          categoryId: planToEdit.category_id || categories[0]?.id || "",
          durationDays: planToEdit.duration_days || 30,
          price: Number(planToEdit.price) || 0,
          isActive: Boolean(planToEdit.is_active),
        });
      } else {
        reset({
          name: "",
          description: "",
          categoryId: categories[0]?.id || "",
          durationDays: 30,
          price: 1999,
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
  }, [isOpen, planToEdit, categories, reset]);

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

  useEffect(() => {
    if (submitting && dialogRef.current) {
      dialogRef.current.focus();
    }
  }, [submitting]);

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
      aria-labelledby="plan-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-lg bg-[#141416] border border-[#27272A] rounded-xl shadow-2xl p-6 relative overflow-hidden focus:outline-none"
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#27272A]">
          <div>
            <h2 id="plan-modal-title" className="text-lg font-bold text-[#F4F4F5] font-display uppercase">
              {isEditing ? "Edit Membership Plan" : "Create New Membership Plan"}
            </h2>
            <p className="text-xs text-[#8A8D93]">
              Configure plan pricing, category, and access duration.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="text-[#8A8D93] hover:text-[#F4F4F5] text-lg leading-none p-1.5 rounded-lg hover:bg-[#1E1E22]"
          >
            ×
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 p-3 rounded-lg bg-rose-950/60 border border-rose-500/30 text-rose-300 text-xs font-medium"
          >
            {typeof error === "string" ? error : error.message || "Failed to save plan."}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4 text-xs">
          <div>
            <label className="block text-[#8A8D93] font-semibold uppercase tracking-wider mb-1">
              Plan Name *
            </label>
            <input
              type="text"
              {...register("name")}
              placeholder="e.g. CrossFit Unlimited Monthly"
              className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2.5 text-[#F4F4F5] placeholder-[#8A8D93] focus:outline-none focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E]"
            />
            {errors.name && (
              <p className="mt-1 text-rose-400 text-[11px]">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[#8A8D93] font-semibold uppercase tracking-wider mb-1">
                Plan Category *
              </label>
              <select
                {...register("categoryId")}
                className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2.5 text-[#F4F4F5] focus:outline-none focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="mt-1 text-rose-400 text-[11px]">{errors.categoryId.message}</p>
              )}
            </div>

            <div>
              <label className="block text-[#8A8D93] font-semibold uppercase tracking-wider mb-1">
                Duration (Days) *
              </label>
              <input
                type="number"
                {...register("durationDays")}
                placeholder="30"
                className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2.5 text-[#F4F4F5] focus:outline-none focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E]"
              />
              {errors.durationDays && (
                <p className="mt-1 text-rose-400 text-[11px]">{errors.durationDays.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-[#8A8D93] font-semibold uppercase tracking-wider mb-1">
              Price (₹ INR) *
            </label>
            <input
              type="number"
              step="any"
              {...register("price")}
              placeholder="1999"
              className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2.5 text-[#F4F4F5] focus:outline-none focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E]"
            />
            {errors.price && (
              <p className="mt-1 text-rose-400 text-[11px]">{errors.price.message}</p>
            )}
          </div>

          <div>
            <label className="block text-[#8A8D93] font-semibold uppercase tracking-wider mb-1">
              Description
            </label>
            <textarea
              rows={3}
              {...register("description")}
              placeholder="What access privileges and perks are included in this plan?"
              className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2.5 text-[#F4F4F5] placeholder-[#8A8D93] focus:outline-none focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E]"
            />
            {errors.description && (
              <p className="mt-1 text-rose-400 text-[11px]">{errors.description.message}</p>
            )}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="plan-is-active"
              {...register("isActive")}
              className="w-4 h-4 rounded bg-[#1E1E22] border-[#27272A] text-[#C8102E] focus:ring-[#C8102E] focus:ring-offset-[#141416]"
            />
            <label htmlFor="plan-is-active" className="text-[#F4F4F5] font-medium cursor-pointer">
              Active and visible in Member Plan Catalog
            </label>
          </div>

          {!isOnline && (
            <p className="text-[11px] text-amber-400 bg-amber-500/10 border border-amber-500/25 rounded-lg px-3 py-2">
              Plan configuration mutations require an active internet connection.
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#27272A]">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 rounded-lg text-xs font-medium text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22] border border-[#27272A] transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !isOnline}
              title={!isOnline ? "Network offline - plan updates require an internet connection" : undefined}
              className="btn-primary text-xs px-5 py-2 gap-2"
            >
              {submitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/25 border-t-white rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{isEditing ? "Save Changes" : "Create Plan"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
