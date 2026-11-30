import React, { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { refundFormSchema } from "../../schemas/refundSchemas.js";
import { formatCurrency } from "../../utils/formatters.js";
import { useNetworkStatus } from "../../hooks/useNetworkStatus.js";

/**
 * Modal dialog for processing payment refunds with ceiling boundary validation.
 *
 * @param {{
 *   payment: Object|null,
 *   isOpen: boolean,
 *   onClose: () => void,
 *   onConfirm: (payload: { paymentId: number, amount: number, reason: string }) => Promise<void>,
 *   refunding?: boolean
 * }} props
 */
export function IssueRefundModal({
  payment,
  isOpen,
  onClose,
  onConfirm,
  refunding = false,
}) {
  const previouslyFocusedElementRef = useRef(null);
  const dialogRef = useRef(null);
  const { isOnline } = useNetworkStatus();

  const amount = payment ? Number(payment.amount) || 0 : 0;
  const refundedAmount = payment ? Number(payment.refunded_amount) || 0 : 0;
  const remainingCeiling = Math.max(0, amount - refundedAmount);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(refundFormSchema),
    defaultValues: {
      amount: remainingCeiling,
      reason: "",
    },
  });

  const wasOpenRef = useRef(false);

  // Reset form values whenever a new payment or open state occurs
  useEffect(() => {
    if (isOpen && payment) {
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
      reset({
        amount: remainingCeiling,
        reason: "",
      });
    }
    wasOpenRef.current = Boolean(isOpen && payment);

    if (!isOpen && previouslyFocusedElementRef.current) {
      if (typeof previouslyFocusedElementRef.current.focus === "function") {
        previouslyFocusedElementRef.current.focus();
      }
      previouslyFocusedElementRef.current = null;
    }
  }, [isOpen, payment, remainingCeiling, reset]);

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

  // When refunding changes, ensure focus remains inside dialog
  useEffect(() => {
    if (refunding && dialogRef.current) {
      dialogRef.current.focus();
    }
  }, [refunding]);

  // Separate Escape-key and Tab-trap listener
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !refunding) {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length || refunding) {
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
  }, [isOpen, refunding, onClose]);

  if (!isOpen || !payment) return null;

  const handleFormSubmit = async (data) => {
    if (Number(data.amount) > remainingCeiling) {
      setError("amount", {
        type: "manual",
        message: `Refund amount cannot exceed the remaining balance of ${formatCurrency(remainingCeiling)}.`,
      });
      return;
    }

    await onConfirm({
      paymentId: payment.id,
      amount: Number(data.amount),
      reason: data.reason,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="refund-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget && !refunding) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-md bg-[#141416] border border-[#27272A] rounded-2xl shadow-2xl p-6 relative focus:outline-none"
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#27272A]">
          <div>
            <h2
              id="refund-modal-title"
              className="text-lg font-bold text-[#F4F4F5] font-display uppercase tracking-[0.025em]"
            >
              Issue Payment Refund
            </h2>
            <p className="text-xs text-[#8A8D93]">
              Transaction Ref #{payment.transaction_reference || payment.id}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={refunding}
            className="text-[#8A8D93] hover:text-[#F4F4F5] text-lg leading-none p-1 rounded hover:bg-[#1E1E22]"
          >
            ×
          </button>
        </div>

        {/* Financial Ceiling Balance Breakdown */}
        <div className="mt-4 p-4 rounded-xl bg-[#1E1E22] border border-[#27272A] space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-[#8A8D93]">Original Gross Paid:</span>
            <span className="font-semibold text-[#F4F4F5]">
              {formatCurrency(amount)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8A8D93]">Previously Refunded:</span>
            <span className="font-semibold text-amber-400">
              {formatCurrency(refundedAmount)}
            </span>
          </div>
          <div className="flex justify-between border-t border-[#27272A] pt-2 font-bold">
            <span className="text-[#F4F4F5]">Remaining Refundable Balance:</span>
            <span className="text-emerald-400">
              {formatCurrency(remainingCeiling)}
            </span>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="mt-4 space-y-4 text-xs"
        >
          {/* Refund Amount */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[#F4F4F5] font-medium">
                Refund Amount (₹ INR) *
              </label>
              <button
                type="button"
                onClick={() => setValue("amount", remainingCeiling)}
                className="text-[11px] text-[#E01536] hover:text-[#F4F4F5] font-semibold transition-colors"
              >
                Full Remaining
              </button>
            </div>
            <input
              type="number"
              step="any"
              max={remainingCeiling}
              {...register("amount")}
              className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2 text-[#F4F4F5] focus:outline-none focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E]"
            />
            {errors.amount && (
              <p className="mt-1 text-rose-400 text-[11px]">
                {errors.amount.message}
              </p>
            )}
          </div>

          {/* Reason */}
          <div>
            <label className="block text-[#F4F4F5] font-medium mb-1">
              Reason for Refund *
            </label>
            <textarea
              rows={3}
              {...register("reason")}
              placeholder="e.g. Member relocated; Customer service concession..."
              className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2 text-[#F4F4F5] placeholder-[#8A8D93] focus:outline-none focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E]"
            />
            {errors.reason && (
              <p className="mt-1 text-rose-400 text-[11px]">
                {errors.reason.message}
              </p>
            )}
          </div>

          {!isOnline && (
            <p className="text-[11px] text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
              Financial operations require an active internet connection. Please reconnect before refunding.
            </p>
          )}

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#27272A]">
            <button
              type="button"
              onClick={onClose}
              disabled={refunding}
              className="px-4 py-2 rounded-lg text-xs font-medium bg-[#1E1E22] border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={refunding || remainingCeiling <= 0 || !isOnline}
              title={!isOnline ? "Network offline - refunds require an internet connection" : undefined}
              className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#C8102E] hover:bg-[#E01536] text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-[#C8102E]/25"
            >
              {refunding ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <span>Confirm Refund</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
