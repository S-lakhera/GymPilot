import React, { useState, useEffect, useRef } from "react";
import {
  ShieldCheck,
  Lock,
  Loader2,
  Smartphone,
  CreditCard,
  Building2,
  AlertCircle,
  HelpCircle,
} from "lucide-react";
import { formatCurrency } from "../../utils/formatters.js";
import { useNetworkStatus } from "../../hooks/useNetworkStatus.js";
import { UpiPaymentView } from "./UpiPaymentView.jsx";
import { CardPaymentView } from "./CardPaymentView.jsx";
import { NetBankingPaymentView } from "./NetBankingPaymentView.jsx";

/**
 * Self-Contained Mock Payment Gateway Modal (Noir Iron).
 */
export function MockPaymentGatewayModal({
  isOpen,
  isOnline: isOnlineProp,
  amount,
  transactionReference,
  initialMethod = "UPI",
  onConfirm,
  onSuccess,
  onClose,
}) {
  const [activeTab, setActiveTab] = useState(initialMethod);
  const [outcomeSimulation, setOutcomeSimulation] = useState("SUCCESS");
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(1);
  const [errorMessage, setErrorMessage] = useState(null);

  const [vpa, setVpa] = useState("member@upi");
  const [cardData, setCardData] = useState({
    cardNumber: "4532 8920 1234 5678",
    cardHolder: "ALEX SHARMA",
    expiry: "12/28",
    cvv: "789",
  });
  const [selectedBank, setSelectedBank] = useState("HDFC");
  const { isOnline: hookIsOnline } = useNetworkStatus({ notify: false });
  const isOnline = isOnlineProp ?? hookIsOnline;

  const dialogRef = useRef(null);
  const wasOpenRef = useRef(false);
  const previouslyFocusedElementRef = useRef(null);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      previouslyFocusedElementRef.current = document.activeElement;
      setActiveTab(initialMethod);
      setErrorMessage(null);
      setIsProcessing(false);
      setProcessingStep(1);

      setTimeout(() => {
        dialogRef.current?.focus();
      }, 0);
    }
    wasOpenRef.current = isOpen;

    if (!isOpen && previouslyFocusedElementRef.current) {
      if (typeof previouslyFocusedElementRef.current.focus === "function") {
        previouslyFocusedElementRef.current.focus();
      }
      previouslyFocusedElementRef.current = null;
    }
  }, [isOpen, initialMethod]);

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
        if (e.key === "Escape" && !isProcessing) {
          e.preventDefault();
          onClose();
          return;
        }
        if (e.key === "Tab" && dialogRef.current) {
          const focusable = dialogRef.current.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          );
          if (!focusable.length || isProcessing) {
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
  }, [isOpen, onClose, isProcessing]);

  if (!isOpen) return null;

  const handleCardChange = (field, value) => {
    setCardData((prev) => ({ ...prev, [field]: value }));
  };

  const handleExecutePayment = async () => {
    setErrorMessage(null);
    setIsProcessing(true);
    setProcessingStep(1);

    setTimeout(() => {
      setProcessingStep(2);
    }, 900);

    setTimeout(() => {
      setProcessingStep(3);
    }, 1800);

    setTimeout(async () => {
      try {
        const result = await onConfirm(outcomeSimulation);
        if (outcomeSimulation === "SUCCESS" && result) {
          onSuccess(result);
        } else {
          setErrorMessage(
            result?.message ||
              "Payment failed: Simulated card decline / insufficient funds. Transaction recorded as FAILED.",
          );
        }
      } catch (err) {
        setErrorMessage(err.message || "Simulated payment processing error.");
      } finally {
        setIsProcessing(false);
      }
    }, 2400);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gateway-heading"
      ref={dialogRef}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in focus:outline-none"
    >
      <div className="bg-[#141416] border border-[#27272A] rounded-xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Gateway Header */}
        <div className="bg-[#0B0B0C] text-[#F4F4F5] px-5 py-4 flex items-center justify-between border-b border-[#27272A]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#C8102E]/15 border border-[#C8102E]/35 text-[#C8102E] flex items-center justify-center font-bold">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3
                  id="gateway-heading"
                  className="text-base font-bold font-display uppercase text-[#F4F4F5]"
                >
                  GymForge Secure Gateway
                </h3>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                  Demo
                </span>
              </div>
              <p className="text-[11px] text-[#8A8D93] font-mono">
                Ref: {transactionReference}
              </p>
            </div>
          </div>
          <div className="text-right tabular-nums">
            <span className="text-[10px] text-[#8A8D93] block uppercase tracking-wider">
              Payable
            </span>
            <span className="text-lg font-bold font-display text-[#C8102E]">
              {formatCurrency(amount)}
            </span>
          </div>
        </div>

        {/* Payment Methods Tab Switcher */}
        <div className="flex border-b border-[#27272A] bg-[#0B0B0C]/60 p-1.5 gap-1 text-xs">
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => setActiveTab("UPI")}
            className={`flex-1 py-2 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === "UPI"
                ? "bg-[#C8102E] text-white"
                : "text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22]"
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" /> UPI
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => setActiveTab("CARD")}
            className={`flex-1 py-2 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === "CARD"
                ? "bg-[#C8102E] text-white"
                : "text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22]"
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" /> Card
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => setActiveTab("NET_BANKING")}
            className={`flex-1 py-2 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === "NET_BANKING"
                ? "bg-[#C8102E] text-white"
                : "text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22]"
            }`}
          >
            <Building2 className="w-3.5 h-3.5" /> Net Banking
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          {activeTab === "UPI" && (
            <UpiPaymentView amount={amount} vpa={vpa} onVpaChange={setVpa} />
          )}
          {activeTab === "CARD" && (
            <CardPaymentView
              cardData={cardData}
              onCardChange={handleCardChange}
            />
          )}
          {activeTab === "NET_BANKING" && (
            <NetBankingPaymentView
              selectedBank={selectedBank}
              onBankSelect={setSelectedBank}
            />
          )}

          {/* Test Outcome Simulator Control */}
          <div className="pt-2 border-t border-[#27272A]">
            <div className="p-3 rounded-xl bg-[#1E1E22] border border-[#27272A] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#F4F4F5] flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-[#8A8D93]" /> Test Scenario Outcome
                </span>
                <span className="text-[10px] text-[#8A8D93]">
                  Portfolio Sandbox
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => setOutcomeSimulation("SUCCESS")}
                  className={`py-1.5 px-3 rounded-lg font-semibold border text-center transition-colors ${
                    outcomeSimulation === "SUCCESS"
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                      : "bg-[#141416] text-[#8A8D93] border-[#27272A] hover:text-[#F4F4F5]"
                  }`}
                >
                  ✓ Test SUCCESS
                </button>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => setOutcomeSimulation("FAILED")}
                  className={`py-1.5 px-3 rounded-lg font-semibold border text-center transition-colors ${
                    outcomeSimulation === "FAILED"
                      ? "bg-rose-950/60 text-rose-300 border-rose-500/40"
                      : "bg-[#141416] text-[#8A8D93] border-[#27272A] hover:text-[#F4F4F5]"
                  }`}
                >
                  ✕ Test FAILURE
                </button>
              </div>
            </div>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2 animate-fade-in">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <strong className="block">Payment Failed:</strong>
                {errorMessage}
              </div>
            </div>
          )}

          {isProcessing && (
            <div className="p-4 rounded-xl bg-[#0B0B0C] border border-[#27272A] text-[#F4F4F5] text-center space-y-2.5 animate-fade-in">
              <Loader2 className="w-7 h-7 animate-spin mx-auto text-[#C8102E]" />
              <div className="text-xs font-semibold">
                {processingStep === 1 && "Connecting to bank authentication servers..."}
                {processingStep === 2 && "Verifying payment authorization token..."}
                {processingStep === 3 && "Completing settlement with GymForge ledger..."}
              </div>
              <p className="text-[10px] text-[#8A8D93]">
                Please do not refresh or close this window
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[#0B0B0C] border-t border-[#27272A] flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={isProcessing}
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22] border border-[#27272A] transition-colors disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isProcessing || !isOnline}
            title={!isOnline ? "Payment settlement is paused in offline mode" : undefined}
            onClick={handleExecutePayment}
            className="btn-primary text-xs py-2.5 px-5 flex items-center gap-1.5 tabular-nums"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <ShieldCheck className="w-3.5 h-3.5" />
                Pay {formatCurrency(amount)}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default MockPaymentGatewayModal;
