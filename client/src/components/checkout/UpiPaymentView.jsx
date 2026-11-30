import React, { useState } from "react";
import { QrCode, Smartphone, Copy, Check } from "lucide-react";

/**
 * Simulated UPI Payment View.
 */
export function UpiPaymentView({ amount, vpa, onVpaChange }) {
  const [copied, setCopied] = useState(false);
  const sampleVpa = "gymforge.pay@upi";

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(sampleVpa);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } else {
        setCopied(false);
      }
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-4 pt-1">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        {/* Dynamic Simulated QR Code (white contrast matrix for authentic QR scanning) */}
        <div className="flex flex-col items-center justify-center p-4 bg-[#1E1E22] border border-[#27272A] rounded-xl text-center">
          <div className="w-32 h-32 bg-white p-2 rounded-lg flex items-center justify-center">
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full text-[#0B0B0C]"
              fill="currentColor"
              aria-label="Simulated UPI QR Code"
            >
              <rect x="5" y="5" width="26" height="26" rx="3" fill="currentColor" />
              <rect x="9" y="9" width="18" height="18" fill="white" />
              <rect x="13" y="13" width="10" height="10" fill="currentColor" />

              <rect x="69" y="5" width="26" height="26" rx="3" fill="currentColor" />
              <rect x="73" y="9" width="18" height="18" fill="white" />
              <rect x="77" y="13" width="10" height="10" fill="currentColor" />

              <rect x="5" y="69" width="26" height="26" rx="3" fill="currentColor" />
              <rect x="9" y="73" width="18" height="18" fill="white" />
              <rect x="13" y="77" width="10" height="10" fill="currentColor" />

              <circle cx="45" cy="18" r="4" />
              <circle cx="55" cy="18" r="3" />
              <circle cx="40" cy="35" r="3" />
              <circle cx="50" cy="45" r="4" />
              <circle cx="60" cy="40" r="3" />
              <circle cx="45" cy="55" r="4" />
              <circle cx="75" cy="50" r="3" />
              <circle cx="85" cy="65" r="4" />
              <circle cx="35" cy="75" r="3" />
              <circle cx="48" cy="80" r="4" />
              <circle cx="65" cy="75" r="4" />
              <circle cx="80" cy="85" r="3" />
            </svg>
          </div>
          <span className="text-[11px] font-medium text-[#8A8D93] mt-2 flex items-center gap-1">
            <QrCode className="w-3.5 h-3.5 text-[#C8102E]" /> Scan with any UPI App
          </span>
        </div>

        {/* VPA Handle Option */}
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-[#F4F4F5] block mb-1">
              Virtual Payment Address (VPA / UPI ID)
            </label>
            <input
              type="text"
              value={vpa}
              onChange={(e) => onVpaChange(e.target.value)}
              placeholder="e.g. member@okhdfcbank"
              className="w-full text-xs px-3 py-2.5 rounded-lg bg-[#1E1E22] border border-[#27272A] text-[#F4F4F5] placeholder-[#8A8D93] focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E] outline-none"
            />
            <p className="text-[11px] text-[#8A8D93] mt-1">
              Supports Google Pay, PhonePe, Paytm, or BHIM.
            </p>
          </div>

          <div className="p-2.5 rounded-lg bg-[#1E1E22] border border-[#27272A] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#C8102E]" />
              <span className="text-[#8A8D93]">Gym UPI ID:</span>
              <strong className="text-[#F4F4F5]">{sampleVpa}</strong>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="text-[#8A8D93] hover:text-[#C8102E] p-1 transition-colors"
              title="Copy UPI ID"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UpiPaymentView;
