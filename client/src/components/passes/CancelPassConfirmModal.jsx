import React, { useEffect, useRef } from "react";
import { formatDate, formatCurrency } from "../../utils/formatters.js";

/**
 * Accessible confirmation dialog for cancelling a queued gym pass.
 */
export function CancelPassConfirmModal({
  pass,
  isOpen,
  onClose,
  onConfirm,
  cancelling = false,
  error = null,
}) {
  const confirmBtnRef = useRef(null);
  const previouslyFocusedElementRef = useRef(null);
  const dialogRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      previouslyFocusedElementRef.current = document.activeElement;
      confirmBtnRef.current?.focus();
    }
    wasOpenRef.current = isOpen;

    if (!isOpen && previouslyFocusedElementRef.current) {
      if (typeof previouslyFocusedElementRef.current.focus === "function") {
        previouslyFocusedElementRef.current.focus();
      }
      previouslyFocusedElementRef.current = null;
    }
  }, [isOpen]);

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
    if (isOpen) {
      if (cancelling) {
        dialogRef.current?.focus();
      } else if (confirmBtnRef.current && !confirmBtnRef.current.disabled) {
        confirmBtnRef.current.focus();
      }
    }
  }, [isOpen, cancelling]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !cancelling) {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(
          'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length || cancelling) {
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
  }, [isOpen, cancelling, onClose]);

  if (!isOpen || !pass) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !cancelling) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-md bg-[#141416] border border-[#27272A] rounded-xl shadow-2xl p-6 relative focus:outline-none"
      >
        <div className="flex items-center gap-3 text-rose-300 mb-4">
          <div className="w-10 h-10 rounded-lg bg-rose-950/60 border border-rose-500/30 flex items-center justify-center text-lg font-bold">
            !
          </div>
          <div>
            <h2 id="cancel-dialog-title" className="text-lg font-bold text-[#F4F4F5] font-display uppercase">
              Cancel Queued Pass?
            </h2>
            <p className="text-xs text-[#8A8D93]">This action will cancel your upcoming renewal.</p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 mb-4 rounded-lg bg-rose-950/60 border border-rose-500/30 text-rose-300 text-xs font-medium"
          >
            {typeof error === "string" ? error : error.message || "Failed to cancel pass. Please try again."}
          </div>
        )}

        <div className="bg-[#1E1E22] rounded-xl p-4 border border-[#27272A] mb-4 text-xs space-y-2 tabular-nums">
          <div className="flex justify-between">
            <span className="text-[#8A8D93]">Membership:</span>
            <span className="font-semibold text-[#F4F4F5]">{pass.plan_name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8A8D93]">Category:</span>
            <span className="text-[#F4F4F5]">{pass.category_name || "General"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8A8D93]">Scheduled Activation:</span>
            <span className="text-[#F4F4F5]">{formatDate(pass.start_date)}</span>
          </div>
          <div className="flex justify-between border-t border-[#27272A] pt-2">
            <span className="text-[#8A8D93]">Amount Paid:</span>
            <span className="font-bold text-[#F4F4F5]">
              {formatCurrency(pass.price_paid ?? pass.final_amount)}
            </span>
          </div>
        </div>

        <p className="text-xs text-[#8A8D93] leading-relaxed mb-6">
          Are you sure you want to cancel this queued pass? It will not activate when your current pass expires.
        </p>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={cancelling}
            className="px-4 py-2 rounded-lg text-xs font-medium text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22] border border-[#27272A] transition-colors disabled:opacity-50"
          >
            Keep Pass
          </button>
          <button
            ref={confirmBtnRef}
            type="button"
            onClick={() => onConfirm(pass.id)}
            disabled={cancelling}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-rose-200 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {cancelling ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                <span>Cancelling...</span>
              </>
            ) : (
              <span>Yes, Cancel Pass</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
