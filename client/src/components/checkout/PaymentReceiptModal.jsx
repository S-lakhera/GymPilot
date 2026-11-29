import React, { useRef, useEffect } from "react";
import {
  CheckCircle2,
  Receipt,
  Printer,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { formatCurrency, formatDateTime } from "../../utils/formatters.js";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "../../utils/constants.js";

/**
 * Payment Receipt Dialog displayed after successful payment completion.
 */
export function PaymentReceiptModal({ isOpen, receiptData, onClose }) {
  const navigate = useNavigate();
  const dialogRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      const handleKeyDown = (e) => {
        if (e.key === "Escape") onClose();
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen || !receiptData?.payment) return null;

  const payment = receiptData.payment;
  const plan = receiptData.plan;

  const handleGoToPasses = () => {
    onClose();
    navigate(ROUTES.PASSES);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-dialog-heading"
      ref={dialogRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
    >
      <div className="bg-[#141416] border border-[#27272A] rounded-xl p-6 max-w-lg w-full shadow-2xl space-y-5">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3
            id="receipt-dialog-heading"
            className="text-2xl font-bold font-display uppercase text-[#F4F4F5]"
          >
            Payment Confirmed!
          </h3>
          <p className="text-xs text-[#8A8D93]">
            Your gym membership has been processed and confirmed.
          </p>
        </div>

        <div className="bg-[#0B0B0C] border border-[#27272A] rounded-xl p-4 space-y-3.5 text-xs">
          <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
            <div className="flex items-center gap-2 text-[#F4F4F5] font-bold">
              <Receipt className="w-4 h-4 text-[#C8102E]" />
              <span>GymPilot Official Receipt</span>
            </div>
            <span className="text-[11px] font-mono text-[#8A8D93]">
              {payment.transaction_reference || payment.transactionReference}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 tabular-nums">
            <div>
              <span className="text-[11px] text-[#8A8D93] block">
                Purchased Plan
              </span>
              <strong className="text-[#F4F4F5] text-xs font-semibold">
                {plan?.name || "Gym Membership"}
              </strong>
            </div>
            <div>
              <span className="text-[11px] text-[#8A8D93] block">
                Duration
              </span>
              <strong className="text-[#F4F4F5] text-xs font-semibold">
                {plan?.duration_days || plan?.durationDays || 30} Days
              </strong>
            </div>
            <div>
              <span className="text-[11px] text-[#8A8D93] block">
                Payment Method
              </span>
              <span className="text-[#F4F4F5] font-medium uppercase tracking-wider">
                {payment.payment_method || payment.paymentMethod || "UPI"}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-[#8A8D93] block">
                Transaction Date
              </span>
              <span className="text-[#F4F4F5] font-medium">
                {formatDateTime(
                  payment.payment_date || payment.paymentDate || new Date(),
                )}
              </span>
            </div>
          </div>

          <div className="border-t border-[#27272A] pt-3 flex items-center justify-between tabular-nums">
            <span className="font-bold text-[#F4F4F5] text-sm">
              Total Paid
            </span>
            <span className="font-bold font-display text-xl text-emerald-400">
              {formatCurrency(payment.amount)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#8A8D93]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#C8102E]" /> Verified Transaction • Stored securely in GymPilot Ledger
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#27272A]">
          <button
            type="button"
            onClick={handlePrint}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22] border border-[#27272A] transition-colors inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" /> Print Receipt
          </button>
          <button
            type="button"
            onClick={handleGoToPasses}
            className="btn-primary text-xs py-2 px-4 inline-flex items-center gap-1.5"
          >
            View My Passes <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default PaymentReceiptModal;
