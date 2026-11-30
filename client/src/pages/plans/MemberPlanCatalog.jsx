import React, { useState, useEffect, useCallback, useRef } from "react";
import { Sparkles, Dumbbell, Layers, Loader2 } from "lucide-react";
import { usePlans } from "../../hooks/usePlans.js";
import { subscriptionApi } from "../../api/subscriptionApi.js";
import { CategoryFilterChips } from "../../components/plans/CategoryFilterChips.jsx";
import { PlanCatalogCard } from "../../components/plans/PlanCatalogCard.jsx";
import { CheckoutModal } from "../../components/checkout/CheckoutModal.jsx";

/**
 * Member Plan Catalog Page.
 * Category-aware membership browsing with in-place CheckoutModal.
 */
export function MemberPlanCatalog() {
  const {
    categories,
    filteredPlans,
    selectedCategoryId,
    setSelectedCategoryId,
    isLoading: plansLoading,
    error: plansError,
  } = usePlans();

  const [activePasses, setActivePasses] = useState([]);
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState(null);
  const subReqIdRef = useRef(0);

  const fetchMemberPasses = useCallback(async () => {
    const currentReqId = ++subReqIdRef.current;
    try {
      const res = await subscriptionApi.listSubscriptions();
      if (currentReqId === subReqIdRef.current) {
        setActivePasses(res.subscriptions || []);
      }
    } catch {
      // Non-blocking for catalog browsing
    }
  }, []);

  useEffect(() => {
    fetchMemberPasses();
    return () => {
      subReqIdRef.current++;
    };
  }, [fetchMemberPasses]);

  const handleCheckoutComplete = () => {
    fetchMemberPasses();
  };

  return (
    <div className="space-y-6 w-full max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="bg-[#141416] border border-[#27272A] border-l-4 border-l-[#C8102E] rounded-xl p-5 sm:p-6">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#1E1E22] border border-[#27272A] text-[#C8102E] text-[11px] font-bold uppercase tracking-wider mb-2">
          <Layers className="w-3.5 h-3.5" />
          Membership Passes
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display uppercase text-[#F4F4F5]">
          Plan Catalog &amp; Renewals
        </h1>
        <p className="text-xs sm:text-sm text-[#8A8D93] mt-1">
          Browse available training tiers, add concurrent category passes, or renew your existing memberships.
        </p>
      </div>

      {/* Active Passes Info Banner */}
      {activePasses.some((p) => p.status === "active") && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between text-xs text-emerald-300">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              You have{" "}
              <strong className="text-emerald-200">
                {activePasses.filter((p) => p.status === "active").length} active pass(es)
              </strong>
              . Purchasing an additional pass in an active category will schedule your renewal seamlessly.
            </span>
          </div>
        </div>
      )}

      {/* Category Filter Chips */}
      <CategoryFilterChips
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={setSelectedCategoryId}
      />

      {/* Plans Catalog Grid */}
      {plansLoading ? (
        <div className="flex flex-col items-center justify-center p-16 text-center text-[#8A8D93]">
          <Loader2 className="w-8 h-8 animate-spin text-[#C8102E] mb-3" />
          <p className="text-sm font-semibold">Loading membership plans...</p>
        </div>
      ) : plansError ? (
        <div className="p-6 rounded-xl bg-rose-950/60 border border-rose-500/30 text-center text-xs text-rose-300 max-w-md mx-auto">
          {plansError.message || "Failed to load membership plans."}
        </div>
      ) : filteredPlans.length === 0 ? (
        <div className="p-12 text-center text-[#8A8D93] border border-dashed border-[#27272A] bg-[#141416] rounded-xl max-w-md mx-auto">
          <Dumbbell className="w-8 h-8 text-[#27272A] mx-auto mb-2" />
          <p className="text-sm font-bold text-[#F4F4F5]">
            No Plans In This Category
          </p>
          <p className="text-xs mt-1">
            Select another category to view available options.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlans.map((plan) => (
            <PlanCatalogCard
              key={plan.id}
              plan={plan}
              memberActivePasses={activePasses}
              isAuthenticated={true}
              role="member"
              onSelectPlan={(p) => setSelectedPlanForCheckout(p)}
            />
          ))}
        </div>
      )}

      {/* In-Place Checkout Modal */}
      {selectedPlanForCheckout && (
        <CheckoutModal
          isOpen={Boolean(selectedPlanForCheckout)}
          plan={selectedPlanForCheckout}
          memberActivePasses={activePasses}
          onClose={() => setSelectedPlanForCheckout(null)}
          onCheckoutComplete={handleCheckoutComplete}
        />
      )}
    </div>
  );
}

export default MemberPlanCatalog;
