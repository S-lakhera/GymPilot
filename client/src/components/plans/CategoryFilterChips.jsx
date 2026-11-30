import React from "react";
import { Layers } from "lucide-react";

/**
 * Workout Category Filter Chips Bar.
 */
export function CategoryFilterChips({
  categories = [],
  selectedCategoryId = "all",
  onSelectCategory,
}) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
      <button
        type="button"
        onClick={() => onSelectCategory("all")}
        className={`px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 border ${
          selectedCategoryId === "all"
            ? "bg-[#C8102E] text-white border-[#C8102E]"
            : "bg-[#141416] text-[#8A8D93] border-[#27272A] hover:text-[#F4F4F5] hover:border-[#8A8D93]"
        }`}
      >
        <Layers className="w-3.5 h-3.5" /> All Categories
      </button>

      {categories.map((cat) => {
        const isSelected = String(selectedCategoryId) === String(cat.id);
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.id)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors border ${
              isSelected
                ? "bg-[#C8102E] text-white border-[#C8102E]"
                : "bg-[#141416] text-[#8A8D93] border-[#27272A] hover:text-[#F4F4F5] hover:border-[#8A8D93]"
            }`}
          >
            {cat.name}
          </button>
        );
      })}
    </div>
  );
}

export default CategoryFilterChips;
