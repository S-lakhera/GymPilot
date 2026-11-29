import React from "react";
import { cn } from "../../utils/cn.js";
import { PAYMENT_STATUS, SUBSCRIPTION_STATUS } from "../../utils/constants.js";

/**
 * Standardized status pill badge across GymPilot dashboards.
 * Semantic hues are strictly separated from primary brand Cherry Red (#C8102E).
 *
 * @param {{
 *   status: string|boolean,
 *   type?: 'subscription'|'payment'|'account',
 *   className?: string
 * }} props
 */
export function StatusBadge({ status, type = "subscription", className }) {
  let label = String(status || "").toUpperCase();
  let badgeClasses = "bg-[#1E1E22] text-[#8A8D93] border-[#27272A]";

  if (type === "account" || typeof status === "boolean") {
    const isActive = Boolean(status);
    label = isActive ? "Active Account" : "Inactive Account";
    badgeClasses = isActive
      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
      : "bg-[#1E1E22] text-[#8A8D93] border-[#27272A]";
  } else if (type === "payment") {
    switch (String(status).toUpperCase()) {
      case PAYMENT_STATUS.COMPLETED:
        label = "Completed";
        badgeClasses = "bg-emerald-500/10 text-emerald-400 border-emerald-500/25";
        break;
      case PAYMENT_STATUS.PENDING:
        label = "Pending";
        badgeClasses = "bg-amber-500/10 text-amber-400 border-amber-500/25";
        break;
      case PAYMENT_STATUS.PARTIALLY_REFUNDED:
        label = "Partially Refunded";
        badgeClasses = "bg-orange-500/10 text-orange-400 border-orange-500/25";
        break;
      case PAYMENT_STATUS.REFUNDED:
        label = "Refunded";
        badgeClasses = "bg-[#1E1E22] text-[#8A8D93] border-[#27272A]";
        break;
      case PAYMENT_STATUS.FAILED:
      default:
        label = "Failed";
        badgeClasses = "bg-rose-950/60 text-rose-300 border-rose-500/30";
        break;
    }
  } else {
    // Subscription status
    switch (String(status).toLowerCase()) {
      case SUBSCRIPTION_STATUS.ACTIVE:
        label = "Active";
        badgeClasses = "bg-emerald-500/10 text-emerald-400 border-emerald-500/25";
        break;
      case SUBSCRIPTION_STATUS.QUEUED:
        label = "Queued Renewal";
        badgeClasses = "bg-amber-500/10 text-amber-400 border-amber-500/25";
        break;
      case SUBSCRIPTION_STATUS.EXPIRED:
        label = "Expired";
        badgeClasses = "bg-rose-950/60 text-rose-300 border-rose-500/30";
        break;
      case SUBSCRIPTION_STATUS.PENDING_PAYMENT:
        label = "Pending Payment";
        badgeClasses = "bg-amber-500/10 text-amber-400 border-amber-500/25";
        break;
      case SUBSCRIPTION_STATUS.CANCELLED:
      default:
        label = "Cancelled";
        badgeClasses = "bg-rose-950/60 text-rose-300 border-rose-500/30";
        break;
    }
  }

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border",
        badgeClasses,
        className
      )}
    >
      {label}
    </span>
  );
}

export default StatusBadge;
