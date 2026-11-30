import React from "react";
import { Clock, CheckCircle2, AlertTriangle } from "lucide-react";

/**
 * Scheduling Notice Banner indicating whether the pass activates today or queues behind an active pass.
 */
export function SchedulingNotice({ schedulingInfo }) {
  if (!schedulingInfo) return null;

  if (schedulingInfo.isBlocked) {
    return (
      <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Queue Limit Reached:</span>{" "}
          {schedulingInfo.reason ||
            "A renewal is already scheduled in this category."}
        </div>
      </div>
    );
  }

  if (schedulingInfo.willQueue) {
    return (
      <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs text-amber-300 flex items-start gap-2.5">
        <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Queued Renewal:</span>{" "}
          {schedulingInfo.message ||
            "This pass will be queued to start when your current active pass expires."}
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-300 flex items-center gap-2.5">
      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
      <div>
        <span className="font-bold">Immediate Activation:</span> This pass will be activated immediately upon payment completion.
      </div>
    </div>
  );
}

export default SchedulingNotice;
