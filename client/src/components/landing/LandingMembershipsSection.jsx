import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Calendar, ArrowRight, Layers } from 'lucide-react';
import { ROUTES } from '../../utils/constants.js';
import { formatCurrency } from '../../utils/formatters.js';

/**
 * Pre-configured static plans rendered immediately while cloud backend instances warm up.
 * Synchronized automatically with live database plans once usePlans() resolves.
 */
export const STATIC_FEATURED_PLANS = [
  {
    id: 1,
    name: 'Strength Monthly Pass',
    category_name: 'Strength Training',
    categoryName: 'Strength Training',
    description: '30-day full access to free weights, racks, and calibrated machines.',
    duration_days: 30,
    durationDays: 30,
    price: 899.0,
    is_active: 1,
  },
  {
    id: 2,
    name: 'Strength Quarterly Pass',
    category_name: 'Strength Training',
    categoryName: 'Strength Training',
    description: '90-day comprehensive strength training with discounted quarterly rate.',
    duration_days: 90,
    durationDays: 90,
    price: 2299.0,
    is_active: 1,
  },
  {
    id: 8,
    name: 'CrossFit Quarterly Warrior',
    category_name: 'CrossFit & Functional',
    categoryName: 'CrossFit & Functional',
    description: '90-day intense functional fitness, rigs, and high-intensity workout circuits.',
    duration_days: 90,
    durationDays: 90,
    price: 2499.0,
    is_active: 1,
  },
];

/**
 * Section 6 — Dynamic Membership Passes (#memberships).
 * Pairs live usePlans() catalog & category chips with instant static cold-start fallback.
 *
 * @param {{
 *   categories: Array<Object>,
 *   filteredPlans: Array<Object>,
 *   selectedCategoryId: string|number,
 *   onSelectCategory: (id: string|number) => void,
 *   isLoading: boolean,
 *   error: Object|null,
 *   onSelectPlan: (plan: Object) => void
 * }} props
 * @returns {JSX.Element}
 */
export function LandingMembershipsSection({
  categories = [],
  filteredPlans = [],
  selectedCategoryId = 'all',
  onSelectCategory,
  isLoading,
  error,
  onSelectPlan,
}) {
  // Use live filtered plans once loaded; fall back cleanly to static plans during cold start or errors
  const usingFallback = (isLoading || Boolean(error) || filteredPlans.length === 0) && selectedCategoryId === 'all';
  const displayedPlans = usingFallback
    ? STATIC_FEATURED_PLANS
    : filteredPlans.slice(0, 6);

  return (
    <section
      id="memberships"
      className="scroll-mt-24 py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto space-y-10"
    >
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <p className="text-xs tracking-[0.2em] uppercase text-[#C8102E] font-semibold">
          MEMBERSHIP PASSES
        </p>
        <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase leading-[0.95] tracking-normal text-[#F4F4F5]">
          CHOOSE YOUR TRAINING ACCESS
        </h2>
        <p className="text-sm sm:text-base text-[#8A8D93] leading-relaxed">
          Transparent, category-isolated passes with instant digital activation and sequential renewal queuing.
        </p>
      </div>

      {/* Category Filter Chips */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => onSelectCategory?.('all')}
          className={`px-3.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
            selectedCategoryId === 'all' || !selectedCategoryId
              ? 'bg-[#C8102E] text-white border-[#C8102E]'
              : 'bg-[#141416] text-[#8A8D93] border-[#27272A] hover:text-[#F4F4F5] hover:border-[#8A8D93]'
          }`}
        >
          All Disciplines
        </button>

        {categories.map((cat) => {
          const isSelected = String(selectedCategoryId) === String(cat.id);
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory?.(cat.id)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                isSelected
                  ? 'bg-[#C8102E] text-white border-[#C8102E]'
                  : 'bg-[#141416] text-[#8A8D93] border-[#27272A] hover:text-[#F4F4F5] hover:border-[#8A8D93]'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Plan Cards Grid */}
      {displayedPlans.length > 0 ? (
        <div className="pricing-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedPlans.map((plan, idx) => {
            const isPopular = displayedPlans.length >= 3 ? idx === 1 : idx === 0;
            const duration = plan.duration_days || plan.durationDays;
            const categoryLabel = plan.category_name || plan.categoryName || 'Multi-Discipline';

            return (
              <div
                key={plan.id}
                className={`pricing-card bg-[#141416] rounded-xl p-6 flex flex-col justify-between space-y-6 border transition-colors ${
                  isPopular
                    ? 'border-[#C8102E] shadow-[0_0_24px_rgba(200,16,46,0.2)]'
                    : 'border-[#27272A] hover:border-[#3F3F46]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    {isPopular ? (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#C8102E] text-white">
                        MOST POPULAR
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#1E1E22] text-[#8A8D93] border border-[#27272A]">
                        {categoryLabel}
                      </span>
                    )}

                    <span className="text-xs font-medium text-[#8A8D93] flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-[#C8102E]" /> {duration} Days
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-bold uppercase text-[#F4F4F5]">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-[#8A8D93] mt-1.5 line-clamp-2 leading-relaxed">
                      {plan.description || 'Full training floor access with digital pass verification and coach integration.'}
                    </p>
                  </div>

                  <div className="pt-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display text-4xl font-bold text-[#F4F4F5] tabular-nums">
                        {formatCurrency(plan.price)}
                      </span>
                      <span className="text-xs text-[#8A8D93]">/ {duration}d</span>
                    </div>
                  </div>

                  <ul className="text-xs text-[#8A8D93] space-y-2.5 pt-3 border-t border-[#27272A]">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#C8102E] shrink-0" />
                      <span>{categoryLabel} floor access</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#C8102E] shrink-0" />
                      <span>Real-time digital pass &amp; check-in</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#C8102E] shrink-0" />
                      <span>Sequential renewal protection</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPlan(plan)}
                  className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                    isPopular
                      ? 'bg-[#C8102E] hover:bg-[#E01536] text-white'
                      : 'bg-[#1E1E22] hover:bg-[#27272A] text-[#F4F4F5] border border-[#27272A]'
                  }`}
                >
                  <span>Select Pass</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-10 text-center rounded-xl bg-[#141416] border border-[#27272A] text-[#8A8D93] max-w-md mx-auto">
          <p className="text-sm font-semibold text-[#F4F4F5]">No plans in this category</p>
          <p className="text-xs mt-1">Select another discipline above or view the full catalog.</p>
        </div>
      )}

      {/* Explore All CTA */}
      <div className="text-center pt-2">
        <Link
          to={ROUTES.PLANS}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1E1E22] border border-[#27272A] hover:border-[#C8102E] text-sm font-semibold text-[#F4F4F5] transition-colors"
        >
          <Layers className="w-4 h-4 text-[#C8102E]" />
          <span>Explore All Plans &amp; Disciplines</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}

export default LandingMembershipsSection;
