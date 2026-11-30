import React from "react";
import { useNavigate } from "react-router-dom";
import { Dumbbell, ShieldCheck, Flame, Loader2, Sparkles } from "lucide-react";
import { ROUTES } from "../../utils/constants.js";
import { usePlans } from "../../hooks/usePlans.js";
import { useAuth } from "../../hooks/useAuth.js";
import { CategoryFilterChips } from "../../components/plans/CategoryFilterChips.jsx";
import { PlanCatalogCard } from "../../components/plans/PlanCatalogCard.jsx";

/**
 * Public Plan Catalog Page for Unauthenticated Visitors & Trainers.
 */
export function PublicPlanCatalog() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const {
    categories,
    filteredPlans,
    selectedCategoryId,
    setSelectedCategoryId,
    isLoading,
    error,
  } = usePlans();

  const handleSelectPlan = (plan) => {
    if (isAuthenticated) {
      navigate(ROUTES.DASHBOARD);
      return;
    }
    navigate(ROUTES.REGISTER, {
      state: { from: ROUTES.PLANS, selectedPlanId: plan.id },
    });
  };

  return (
    <div className="pt-28 pb-16 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Hero Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#141416] border border-[#27272A] text-[#C8102E] text-xs font-bold uppercase tracking-[0.2em]">
          <Flame className="w-3.5 h-3.5" /> Transform Your Fitness
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold font-display uppercase text-[#F4F4F5] tracking-normal">
          Flexible Gym Memberships Designed For Your Goals
        </h1>
        <p className="text-sm text-[#8A8D93] leading-relaxed">
          Select from our multi-category training passes. Enjoy unlimited floor access, top-tier coaches, and zero hidden cancellation fees.
        </p>
      </div>

      {/* Category Filter Chips */}
      <div className="flex justify-center">
        <CategoryFilterChips
          categories={categories}
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={setSelectedCategoryId}
        />
      </div>

      {/* Plans Catalog Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-16 text-center text-[#8A8D93]">
          <Loader2 className="w-8 h-8 animate-spin text-[#C8102E] mb-3" />
          <p className="text-sm font-semibold">Loading membership plans...</p>
        </div>
      ) : error ? (
        <div className="p-6 rounded-xl bg-rose-950/60 border border-rose-500/30 text-center text-xs text-rose-300 max-w-md mx-auto">
          {error.message || "Failed to load membership plans."}
        </div>
      ) : filteredPlans.length === 0 ? (
        <div className="p-12 text-center text-[#8A8D93] border border-dashed border-[#27272A] bg-[#141416] rounded-xl max-w-md mx-auto">
          <Dumbbell className="w-8 h-8 text-[#27272A] mx-auto mb-2" />
          <p className="text-sm font-bold text-[#F4F4F5]">
            No Plans Available
          </p>
          <p className="text-xs mt-1">
            Check back soon for upcoming workout tiers.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlans.map((plan) => (
            <PlanCatalogCard
              key={plan.id}
              plan={plan}
              isAuthenticated={isAuthenticated}
              onSelectPlan={handleSelectPlan}
            />
          ))}
        </div>
      )}

      {/* Trust Badges */}
      <div className="pt-8 border-t border-[#27272A] grid grid-cols-1 sm:grid-cols-3 gap-4 text-center text-xs text-[#8A8D93]">
        <div className="flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#C8102E]" /> No Hidden Joining Fees
        </div>
        <div className="flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4 text-[#C8102E]" /> Multi-Category Independence
        </div>
        <div className="flex items-center justify-center gap-2">
          <Dumbbell className="w-4 h-4 text-[#C8102E]" /> Certified Personal Induction
        </div>
      </div>
    </div>
  );
}

export default PublicPlanCatalog;
