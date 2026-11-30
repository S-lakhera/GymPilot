import React from "react";
import { cn } from "../../utils/cn.js";

/**
 * Accessible Noir Iron Textarea primitive.
 */
export const Textarea = React.forwardRef(
  ({ className, hasError = false, rows = 3, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        rows={rows}
        aria-invalid={hasError ? "true" : undefined}
        className={cn(
          "w-full rounded-lg bg-[#1E1E22] border text-[#F4F4F5] placeholder:text-[#8A8D93] text-sm px-3.5 py-2.5 transition-colors duration-150",
          "focus:outline-none focus:ring-1",
          hasError
            ? "border-rose-500/70 focus:border-rose-400 focus:ring-rose-500/40"
            : "border-[#27272A] focus:border-[#C8102E] focus:ring-[#C8102E]",
          className,
        )}
        {...props}
      />
    );
  },
);

Textarea.displayName = "Textarea";
