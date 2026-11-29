import React from "react";
import { cn } from "../../utils/cn.js";

/**
 * Accessible Noir Iron Input primitive.
 * Supports slots for leading and trailing icons (e.g. password toggle).
 */
export const Input = React.forwardRef(
  (
    {
      className,
      type = "text",
      hasError = false,
      startIcon: StartIcon,
      endSlot,
      ...props
    },
    ref,
  ) => {
    return (
      <div className="relative flex items-center w-full">
        {StartIcon && (
          <div className="absolute left-3 flex items-center pointer-events-none text-[#8A8D93]">
            <StartIcon className="w-4 h-4" />
          </div>
        )}
        <input
          ref={ref}
          type={type}
          aria-invalid={hasError ? "true" : undefined}
          className={cn(
            "w-full rounded-lg bg-[#1E1E22] border text-[#F4F4F5] placeholder:text-[#8A8D93] text-sm transition-colors duration-150",
            "focus:outline-none focus:ring-1",
            StartIcon ? "pl-9" : "pl-3.5",
            endSlot ? "pr-10" : "pr-3.5",
            "py-2.5",
            hasError
              ? "border-rose-500/70 focus:border-rose-400 focus:ring-rose-500/40"
              : "border-[#27272A] focus:border-[#C8102E] focus:ring-[#C8102E]",
            className,
          )}
          {...props}
        />
        {endSlot && (
          <div className="absolute right-2.5 flex items-center">{endSlot}</div>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
