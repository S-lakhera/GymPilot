import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../../utils/cn.js";

const BUTTON_VARIANTS = {
  default:
    "bg-[#C8102E] text-white font-semibold hover:bg-[#E01536] shadow-[0_0_20px_rgba(200,16,46,0.2)] active:translate-y-px",
  secondary:
    "bg-[#1E1E22] text-[#F4F4F5] font-medium border border-[#27272A] hover:border-[#8A8D93] hover:bg-[#27272A]/80 active:translate-y-px",
  outline:
    "border border-[#27272A] bg-transparent text-[#F4F4F5] font-medium hover:bg-[#1E1E22] hover:border-[#8A8D93] active:translate-y-px",
  ghost:
    "text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22]/70",
  danger:
    "bg-rose-950/80 border border-rose-500/35 text-rose-200 font-semibold hover:bg-rose-900/90 active:translate-y-px",
};

const BUTTON_SIZES = {
  sm: "px-2.5 py-1.5 text-xs rounded-lg gap-1.5",
  md: "px-4 py-2 text-sm rounded-lg gap-2",
  lg: "px-5 py-2.5 text-base rounded-lg gap-2.5",
};

/**
 * Accessible Noir Iron Button component with loading indicators and variant styling.
 */
export const Button = React.forwardRef(
  (
    {
      className,
      variant = "default",
      size = "md",
      isLoading = false,
      disabled = false,
      children,
      type = "button",
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex items-center justify-center font-sans transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed select-none cursor-pointer",
          BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.default,
          BUTTON_SIZES[size] || BUTTON_SIZES.md,
          className,
        )}
        {...props}
      >
        {isLoading && (
          <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
        )}
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
