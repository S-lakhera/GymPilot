import React from "react";
import {
  Check,
  Calendar,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { formatCurrency } from "../../utils/formatters.js";

/**
 * Membership Plan Catalog Card with category-aware pass status and Join/Renew CTAs.
 */
export function PlanCatalogCard({
  plan,
  memberActivePasses = [],
  onSelectPlan,
  isAuthenticated = false,
}) {
  const categoryId = plan.category_id ?? plan.categoryId;
  const durationDays = Number(plan.duration_days ?? plan.durationDays ?? 0);
  const isBestValue = durationDays === 90;
  const isSaveMore = durationDays === 365;

  const matchesCategory = (pass) => {
    const passCategoryId = pass.category_id ?? pass.categoryId;
    return (
      categoryId !== undefined &&
      categoryId !== null &&
      passCategoryId !== undefined &&
      passCategoryId !== null &&
      String(passCategoryId) === String(categoryId)
    );
  };

  const activePass = memberActivePasses.find(
    (p) => matchesCategory(p) && p.status === "active",
  );
  const queuedPass = memberActivePasses.find(
    (p) => matchesCategory(p) && p.status === "queued",
  );

  const isRenewalQueued = Boolean(queuedPass);
  const hasActivePass = Boolean(activePass);
  const isHighlightedCta = hasActivePass || isBestValue;

  const getCtaLabel = () => {
    if (!isAuthenticated) return "Join Now";
    if (isRenewalQueued) return "Renewal Queued";
    if (hasActivePass) return "Renew Pass";
    return "Join Plan";
  };

  const getActionBadge = () => {
    if (isRenewalQueued) {
      return (
        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/25">
          Renewal Scheduled
        </span>
      );
    }
    if (hasActivePass) {
      return (
        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-emerald-400" /> Current Active Category
        </span>
      );
    }
    return null;
  };

  const getTierBadge = () => {
    if (isBestValue) {
      return (
        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#C8102E]/15 text-[#C8102E] border border-[#C8102E]/30">
          BEST VALUE
        </span>
      );
    }
    if (isSaveMore) {
      return (
        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#1E1E22] text-[#F4F4F5] border border-[#3F3F46]">
          SAVE MORE
        </span>
      );
    }
    return null;
  };

  return (
    <div
      className={`bg-[#141416] rounded-xl border transition-colors duration-200 flex flex-col justify-between p-6 relative ${
        hasActivePass
          ? "border-[#C8102E] shadow-[0_0_24px_rgba(200,16,46,0.18)]"
          : "border-[#27272A] hover:border-[#3F3F46]"
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#1E1E22] border border-[#27272A] text-[#8A8D93]">
            {plan.category_name || plan.categoryName || "Workout Plan"}
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {getTierBadge()}
            {getActionBadge()}
          </div>
        </div>

        <h3 className="text-2xl font-bold font-display uppercase text-[#F4F4F5] mb-1">
          {plan.name}
        </h3>

        <div className="flex items-center gap-1.5 text-xs text-[#8A8D93] mb-4 tabular-nums">
          <Calendar className="w-3.5 h-3.5 text-[#C8102E]" />
          <span>{durationDays} Days Pass</span>
        </div>

        <div className="mb-5 pb-5 border-b border-[#27272A]">
          <div className="flex items-baseline gap-1.5">
            <span className="text-4xl font-extrabold font-display text-[#F4F4F5] tracking-normal tabular-nums">
              {formatCurrency(plan.price)}
            </span>
            <span className="text-xs text-[#8A8D93] tabular-nums">
              / {durationDays} days
            </span>
          </div>
        </div>

        <div className="space-y-2.5 mb-6 text-xs text-[#8A8D93]">
          {plan.description ? (
            <p className="line-clamp-2 text-[#8A8D93] mb-3 leading-relaxed">
              {plan.description}
            </p>
          ) : (
            <p className="text-[#8A8D93] mb-3 leading-relaxed">
              Full facility and workout floor access in the{" "}
              {plan.category_name || plan.categoryName || "selected"} category.
            </p>
          )}

          <div className="space-y-2 text-[#F4F4F5]">
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-md bg-[#1E1E22] border border-[#27272A] text-[#C8102E] flex items-center justify-center shrink-0">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
              <span>Unlimited category workout zone access</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-md bg-[#1E1E22] border border-[#27272A] text-[#C8102E] flex items-center justify-center shrink-0">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
              <span>Locker and shower facility included</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-md bg-[#1E1E22] border border-[#27272A] text-[#C8102E] flex items-center justify-center shrink-0">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
              <span>Complimentary coach induction assessment</span>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-2">
        <button
          type="button"
          disabled={isRenewalQueued}
          onClick={() => onSelectPlan(plan)}
          className={`w-full py-2.5 px-4 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
            isRenewalQueued
              ? "bg-[#1E1E22] text-[#8A8D93] border border-[#27272A] cursor-not-allowed"
              : isHighlightedCta
                ? "bg-[#C8102E] hover:bg-[#E01536] text-white"
                : "bg-[#1E1E22] border border-[#27272A] text-[#F4F4F5] hover:bg-[#C8102E] hover:border-[#C8102E] hover:text-white"
          }`}
        >
          {getCtaLabel()}{" "}
          {!isRenewalQueued && <ArrowRight className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}

export default PlanCatalogCard;
