import React from "react";
import { cn } from "../../utils/cn.js";

/**
 * Metric & KPI Stat Card.
 * Renders high-visibility metrics with contextual subtitles, trend or status pills,
 * and icon slots using GymPilot's Noir Iron & Cherry Crimson surface ladder.
 *
 * @param {{
 *   title: string,
 *   value: string|number,
 *   subtitle?: string,
 *   icon?: React.ElementType,
 *   badge?: React.ReactNode,
 *   className?: string
 * }} props
 */
export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  badge,
  className,
}) {
  return (
    <div
      className={cn(
        "bg-[#141416] border border-[#27272A] rounded-xl p-5 transition-colors duration-200 hover:border-[#3F3F46]",
        className
      )}
    >
      <div className="flex items-center justify-between text-[#8A8D93] text-xs font-semibold uppercase tracking-wider mb-2">
        <span className="truncate">{title}</span>
        {Icon && (
          <div className="w-8 h-8 rounded-lg bg-[#1E1E22] text-[#C8102E] flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="flex items-baseline justify-between gap-2 mt-1">
        <div className="text-2xl sm:text-3xl font-bold font-display text-[#F4F4F5] tracking-normal tabular-nums">
          {value}
        </div>
        {badge && <div className="shrink-0">{badge}</div>}
      </div>

      {subtitle && (
        <p className="text-xs text-[#8A8D93] mt-1.5 line-clamp-1">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export default StatCard;
