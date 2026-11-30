import React, { useState, useEffect, useRef, useContext } from "react";
import { ToastContext } from "../../context/ToastContext.jsx";
import {
  X,
  CreditCard,
  Smartphone,
  Building2,
  Calendar,
  Layers,
  Loader2,
  ArrowRight,
  WifiOff,
} from "lucide-react";
import { formatCurrency } from "../../utils/formatters.js";
import { useCheckout } from "../../hooks/useCheckout.js";
import { useNetworkStatus } from "../../hooks/useNetworkStatus.js";
import { DiscountCouponInput } from "./DiscountCouponInput.jsx";
import { SchedulingNotice } from "./SchedulingNotice.jsx";
import { MockPaymentGatewayModal } from "./MockPaymentGatewayModal.jsx";
import { PaymentReceiptModal } from "./PaymentReceiptModal.jsx";

/**
 * In-Place Member Checkout Modal (Noir Iron & Cherry Crimson).
 */
export function CheckoutModal({
  isOpen,
  plan,
  memberActivePasses = [],
  onClose,
  onCheckoutComplete,
}) {
  const {
    quote,
    quoteLoading,
    quoteError,
    discountCode,
    paymentMethod,
    setPaymentMethod,
    applyDiscount,
    clearDiscount,
    executeCheckout,
    isCheckingOut,
    checkoutError,
    checkoutResult,
    confirmPaymentSimulation,
    schedulingInfo,
    resetCheckout,
  } = useCheckout(plan, memberActivePasses);

  const [showGateway, setShowGateway] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const { isOnline } = useNetworkStatus();
  const toastCtx = useContext(ToastContext);

  const dialogRef = useRef(null);
  const wasOpenRef = useRef(false);
  const previouslyFocusedElementRef = useRef(null);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      previouslyFocusedElementRef.current = document.activeElement;
      setShowGateway(false);
      setShowReceipt(false);
      setReceiptData(null);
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
      const handleKeyDown = (e) => {
        if (showGateway) return;
        if (e.key === "Escape" && !showReceipt) {
          e.preventDefault();
          onClose();
          return;
        }
        if (e.key === "Tab" && dialogRef.current) {
          const focusable = dialogRef.current.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          );
          if (!focusable.length) {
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
    }
  }, [isOpen, showGateway, showReceipt, onClose]);

  useEffect(() => {
    if (isOpen && !showGateway && !showReceipt && dialogRef.current) {
      const firstInput = dialogRef.current.querySelector(
        'button:not([disabled]), input:not([disabled])'
      );
      if (firstInput) {
        firstInput.focus();
      } else {
        dialogRef.current.focus();
      }
    }
  }, [isOpen, showGateway, showReceipt]);

  if (!isOpen || !plan) return null;

  const basePrice = quote ? quote.baseAmount : Number(plan.price) || 0;
  const discountAmount = quote ? quote.discountAmount : 0;
  const finalAmount = quote ? quote.finalAmount : basePrice;

  const handleProceedToPayment = async () => {
    const res = await executeCheckout();
    if (res && res.payment) {
      setShowGateway(true);
    } else {
      toastCtx?.showToast?.({
        type: "danger",
        eyebrow: "ACTION FAILED",
        message: "Transaction incomplete. No charges were applied—try again.",
      });
    }
  };

  const handleGatewaySuccess = (confirmationResult) => {
    setShowGateway(false);
    setReceiptData({
      payment: confirmationResult.payment,
      plan,
    });
    setShowReceipt(true);
    toastCtx?.showToast?.(
      schedulingInfo.willQueue
        ? {
            type: "info",
            eyebrow: "RENEWAL QUEUED",
            message:
              "Renewal locked in. Queued to activate automatically upon expiry.",
          }
        : {
            type: "success",
            eyebrow: "VERIFIED",
            message: "Pass activated. Floor access privileges are now live.",
          },
    );
    if (onCheckoutComplete) {
      onCheckoutComplete(confirmationResult);
    }
  };

  const handleCloseAll = () => {
    setShowGateway(false);
    setShowReceipt(false);
    resetCheckout();
    onClose();
  };

  return (
    <>
      {!showGateway && !showReceipt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          ref={dialogRef}
          tabIndex={-1}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in outline-none"
        >
          <div className="bg-[#141416] border border-[#27272A] rounded-xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#27272A] flex items-center justify-between">
              <div>
                <h3 id="checkout-modal-title" className="text-lg font-bold font-display uppercase text-[#F4F4F5]">
                  Membership Checkout
                </h3>
                <p className="text-xs text-[#8A8D93] mt-0.5">
                  Review pricing, apply discount coupons, and complete checkout
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22] p-1.5 rounded-lg transition-colors"
                title="Close checkout"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-4">
              {/* Selected Plan Summary Card */}
              <div className="p-4 rounded-xl bg-[#1E1E22] border border-[#27272A] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#F4F4F5] bg-[#141416] border border-[#27272A] px-2.5 py-0.5 rounded-md inline-flex items-center gap-1">
                    <Layers className="w-3 h-3 text-[#C8102E]" />
                    {plan.category_name || plan.categoryName || "Workout Plan"}
                  </span>
                  <span className="text-xs text-[#8A8D93] flex items-center gap-1 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-[#C8102E]" />
                    {plan.duration_days || plan.durationDays} Days Duration
                  </span>
                </div>
                <h4 className="text-base font-bold font-display uppercase text-[#F4F4F5]">{plan.name}</h4>
                {plan.description && (
                  <p className="text-xs text-[#8A8D93] line-clamp-2">
                    {plan.description}
                  </p>
                )}
              </div>

              <SchedulingNotice schedulingInfo={schedulingInfo} />

              <DiscountCouponInput
                discountCode={discountCode}
                quote={quote}
                isLoading={quoteLoading}
                error={quoteError}
                onApply={applyDiscount}
                onClear={clearDiscount}
              />

              {/* Pricing Breakdown Card */}
              <div className="p-4 rounded-xl bg-[#0B0B0C] border border-[#27272A] space-y-2 text-xs tabular-nums">
                <div className="flex items-center justify-between text-[#8A8D93]">
                  <span>Base Plan Price:</span>
                  <span className="font-semibold text-[#F4F4F5]">
                    {formatCurrency(basePrice)}
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex items-center justify-between text-emerald-400">
                    <span>Promotional Savings:</span>
                    <span className="font-bold">
                      -{formatCurrency(discountAmount)}
                    </span>
                  </div>
                )}

                <div className="pt-2 border-t border-[#27272A] flex items-center justify-between text-sm">
                  <span className="font-bold text-[#F4F4F5]">Total Payable:</span>
                  <span className="font-bold font-display text-xl text-[#C8102E]">
                    {formatCurrency(finalAmount)}
                  </span>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#8A8D93] uppercase tracking-wider block">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("UPI")}
                    className={`py-2.5 px-3 rounded-lg border flex flex-col items-center gap-1 transition-colors ${
                      paymentMethod === "UPI"
                        ? "border-[#C8102E] bg-[#C8102E]/10 text-[#F4F4F5] font-bold"
                        : "border-[#27272A] bg-[#1E1E22] text-[#8A8D93] hover:text-[#F4F4F5]"
                    }`}
                  >
                    <Smartphone className="w-4 h-4 text-[#C8102E]" />
                    <span>UPI</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("CARD")}
                    className={`py-2.5 px-3 rounded-lg border flex flex-col items-center gap-1 transition-colors ${
                      paymentMethod === "CARD"
                        ? "border-[#C8102E] bg-[#C8102E]/10 text-[#F4F4F5] font-bold"
                        : "border-[#27272A] bg-[#1E1E22] text-[#8A8D93] hover:text-[#F4F4F5]"
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-[#C8102E]" />
                    <span>Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("NET_BANKING")}
                    className={`py-2.5 px-3 rounded-lg border flex flex-col items-center gap-1 transition-colors ${
                      paymentMethod === "NET_BANKING"
                        ? "border-[#C8102E] bg-[#C8102E]/10 text-[#F4F4F5] font-bold"
                        : "border-[#27272A] bg-[#1E1E22] text-[#8A8D93] hover:text-[#F4F4F5]"
                    }`}
                  >
                    <Building2 className="w-4 h-4 text-[#C8102E]" />
                    <span>Net Banking</span>
                  </button>
                </div>
              </div>

              {checkoutError && (
                <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-500/30 text-xs text-rose-300 font-medium">
                  {checkoutError}
                </div>
              )}
            </div>

            {/* Modal Footer Actions */}
            <div className="px-6 py-4 bg-[#0B0B0C] border-t border-[#27272A] flex items-center justify-between">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22] border border-[#27272A] transition-colors"
              >
                Cancel
              </button>

              {!isOnline && (
                <span className="text-[11px] font-medium text-amber-400 flex items-center gap-1">
                  <WifiOff className="w-3.5 h-3.5" /> Paused Offline
                </span>
              )}

              <button
                type="button"
                disabled={schedulingInfo.isBlocked || isCheckingOut || quoteLoading || !isOnline}
                title={!isOnline ? "Checkout is paused in offline mode" : undefined}
                onClick={handleProceedToPayment}
                className="btn-primary text-xs py-2.5 px-5 flex items-center gap-1.5 tabular-nums"
              >
                {isCheckingOut ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Securing Order...
                  </>
                ) : (
                  <>
                    Proceed to Pay {formatCurrency(finalAmount)}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {showGateway && checkoutResult?.payment && (
        <MockPaymentGatewayModal
          isOpen={showGateway}
          isOnline={isOnline}
          amount={finalAmount}
          transactionReference={
            checkoutResult.payment.transaction_reference ||
            checkoutResult.payment.transactionReference
          }
          initialMethod={paymentMethod}
          onConfirm={confirmPaymentSimulation}
          onSuccess={handleGatewaySuccess}
          onClose={() => setShowGateway(false)}
        />
      )}

      {showReceipt && receiptData && (
        <PaymentReceiptModal
          isOpen={showReceipt}
          receiptData={receiptData}
          onClose={handleCloseAll}
        />
      )}
    </>
  );
}

export default CheckoutModal;
