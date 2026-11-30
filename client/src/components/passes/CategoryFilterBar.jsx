import React from "react";

/**
 * Filter bar displaying category chips with pass counts.
 */
export function CategoryFilterBar({
  categories,
  selectedCategory,
  onSelectCategory,
  totalPassesCount,
}) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
      <button
        type="button"
        onClick={() => onSelectCategory("all")}
        className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 border ${
          selectedCategory === "all"
            ? "bg-[#C8102E] text-white border-[#C8102E]"
            : "bg-[#141416] text-[#8A8D93] hover:text-[#F4F4F5] border-[#27272A]"
        }`}
      >
        <span>All Categories</span>
        <span
          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold tabular-nums ${
            selectedCategory === "all"
              ? "bg-black/25 text-white"
              : "bg-[#1E1E22] text-[#8A8D93]"
          }`}
        >
          {totalPassesCount}
        </span>
      </button>

      {categories.map((cat, idx) => {
        const isSelected = String(selectedCategory) === String(cat.id);
        return (
          <button
            key={cat.id ?? cat.name ?? idx}
            type="button"
            onClick={() => onSelectCategory(cat.id)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 border ${
              isSelected
                ? "bg-[#C8102E] text-white border-[#C8102E]"
                : "bg-[#141416] text-[#8A8D93] hover:text-[#F4F4F5] border-[#27272A]"
            }`}
          >
            <span>{cat.name}</span>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-semibold tabular-nums ${
                isSelected
                  ? "bg-black/25 text-white"
                  : "bg-[#1E1E22] text-[#8A8D93]"
              }`}
            >
              {cat.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
