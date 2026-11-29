import React from "react";
import { Tag, Check, X, Loader2 } from "lucide-react";
import { formatCurrency } from "../../utils/formatters.js";

/**
 * Promotional Discount Coupon Input with real-time validation and savings badge.
 */
export function DiscountCouponInput({
  discountCode,
  quote,
  isLoading,
  error,
  onApply,
  onClear,
}) {
  const [inputVal, setInputVal] = React.useState(discountCode || "");

  const appliedDiscountCode =
    quote?.discountCode || quote?.discount?.code || "";
  const hasDiscount = Boolean(appliedDiscountCode && quote?.discountAmount > 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputVal.trim()) {
      onApply(inputVal.trim().toUpperCase());
    }
  };

  const handleClear = () => {
    setInputVal("");
    onClear();
  };

  return (
    <div className="space-y-2">
      <label htmlFor="promotional-discount-input" className="text-xs font-semibold uppercase tracking-wider text-[#8A8D93] block">
        Promotional Discount Code
      </label>

      {hasDiscount ? (
        <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs">
          <div className="flex items-center gap-2 text-emerald-300">
            <div className="w-6 h-6 rounded-md bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold">
              <Check className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-bold tracking-wider uppercase text-emerald-200">
                {appliedDiscountCode}
              </span>{" "}
              applied — Saved{" "}
              <strong className="text-emerald-300 font-bold tabular-nums">
                {formatCurrency(quote.discountAmount)}
              </strong>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="text-emerald-300 hover:text-white font-semibold p-1 transition-colors"
            title="Remove discount code"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#8A8D93]">
              <Tag className="w-3.5 h-3.5" />
            </div>
            <input
              id="promotional-discount-input"
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value.toUpperCase())}
              placeholder="e.g. WELCOME10"
              disabled={isLoading}
              aria-describedby={error ? "discount-coupon-error" : undefined}
              className="w-full text-xs pl-8 pr-3 py-2.5 rounded-lg bg-[#1E1E22] border border-[#27272A] text-[#F4F4F5] uppercase tracking-wider focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E] outline-none transition-colors placeholder:normal-case placeholder:tracking-normal placeholder-[#8A8D93]"
            />
          </div>
          <button
            type="submit"
            disabled={!inputVal.trim() || isLoading}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1E1E22] border border-[#27272A] hover:border-[#C8102E] text-[#F4F4F5] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            {isLoading && <Loader2 className="w-3 h-3 animate-spin" />}
            Apply
          </button>
        </form>
      )}

      {error && (
        <p id="discount-coupon-error" className="text-[11px] text-rose-400 font-medium flex items-center gap-1 mt-1">
          <X className="w-3 h-3" /> {error}
        </p>
      )}
    </div>
  );
}

export default DiscountCouponInput;
