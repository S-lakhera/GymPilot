import React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn.js";

/**
 * Accessible Noir Iron Select primitive.
 */
export const Select = React.forwardRef(
  ({ className, hasError = false, children, ...props }, ref) => {
    return (
      <div className="relative flex items-center w-full">
        <select
          ref={ref}
          aria-invalid={hasError ? "true" : undefined}
          className={cn(
            "w-full appearance-none rounded-lg bg-[#1E1E22] border text-[#F4F4F5] text-sm px-3.5 py-2.5 pr-9 transition-colors duration-150",
            "focus:outline-none focus:ring-1",
            hasError
              ? "border-rose-500/70 focus:border-rose-400 focus:ring-rose-500/40"
              : "border-[#27272A] focus:border-[#C8102E] focus:ring-[#C8102E]",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <div className="absolute right-3 pointer-events-none text-[#8A8D93]">
          <ChevronDown className="w-4 h-4" />
        </div>
      </div>
    );
  },
);

Select.displayName = "Select";
