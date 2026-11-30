import React, { useState, useRef, useEffect } from "react";
import { RefreshCw, CheckCircle, Loader2, ShieldAlert } from "lucide-react";
import { dashboardApi } from "../../api/dashboardApi.js";
import { useToast } from "../../hooks/useToast.js";
import { formatDateTime } from "../../utils/formatters.js";

/**
 * System Maintenance Card for Administrators.
 * Exposes an on-demand, idempotent batch maintenance trigger to reconcile
 * subscription statuses across the database without hidden background calls.
 *
 * @param {{
 *   onSyncSuccess?: () => void
 * }} props
 */
export function SystemMaintenanceCard({ onSyncSuccess }) {
  const { toast } = useToast();
  const [isSyncing, setIsSyncing] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [lastSyncResult, setLastSyncResult] = useState(null);

  const triggerBtnRef = useRef(null);
  const dialogRef = useRef(null);
  const cancelBtnRef = useRef(null);
  const wasConfirmOpen = useRef(false);

  useEffect(() => {
    if (showConfirm) {
      wasConfirmOpen.current = true;
      const focusTimer = setTimeout(() => {
        cancelBtnRef.current?.focus();
      }, 0);
      return () => clearTimeout(focusTimer);
    } else if (wasConfirmOpen.current) {
      wasConfirmOpen.current = false;
      triggerBtnRef.current?.focus();
    }
  }, [showConfirm]);

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      setShowConfirm(false);
      return;
    }

    if (e.key === "Tab" && dialogRef.current) {
      const focusable = dialogRef.current.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;

      const firstEl = focusable[0];
      const lastEl = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    }
  };

  const handleSyncExecute = async () => {
    setIsSyncing(true);
    setShowConfirm(false);

    try {
      const res = await dashboardApi.syncSubscriptionStatuses();
      setLastSyncResult(res);

      toast.success(
        `Status sync complete: ${res.expiredSubscriptions} expired, ${res.activatedQueuedSubscriptions} queued passes promoted, ${res.purgedStaleSubscriptions} checkouts purged.`
      );

      if (onSyncSuccess) {
        onSyncSuccess();
      }
    } catch (err) {
      toast.error(err.message || "Connection interrupted. Unable to sync subscription statuses.");
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="bg-[#141416] border border-[#27272A] rounded-xl p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#1E1E22] border border-[#27272A] text-[#F4F4F5] text-[11px] font-semibold uppercase tracking-wider">
            <RefreshCw className="w-3 h-3 text-[#C8102E]" />
            Operations &amp; Lifecycle
          </div>
          <h3 className="text-lg font-bold font-display uppercase text-[#F4F4F5]">
            Subscription Status Synchronization
          </h3>
          <p className="text-xs text-[#8A8D93] max-w-xl leading-relaxed">
            Passes automatically self-heal via calendar-date bounds. Run this on-demand batch sync to reconcile database records (expire outdated passes, activate queued renewals, and purge stale checkouts).
          </p>
        </div>

        <div className="shrink-0">
          <button
            ref={triggerBtnRef}
            type="button"
            disabled={isSyncing}
            onClick={() => setShowConfirm(true)}
            className="btn-primary text-xs py-2.5 px-4 inline-flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSyncing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Synchronizing...
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                Run Status Sync
              </>
            )}
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-sync-heading"
          ref={dialogRef}
          onKeyDown={handleKeyDown}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
        >
          <div className="bg-[#141416] border border-[#27272A] rounded-xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/25 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h4 id="confirm-sync-heading" className="text-base font-bold font-display uppercase text-[#F4F4F5]">
                  Confirm Subscription Sync
                </h4>
                <p className="text-xs text-[#8A8D93]">
                  Batch administrative lifecycle maintenance
                </p>
              </div>
            </div>

            <p className="text-xs text-[#8A8D93] leading-relaxed">
              This will evaluate all memberships against today&apos;s date:
              <br />• Expire active subscriptions whose end date has passed.
              <br />• Promote queued renewals whose start date has arrived (if no active plan exists in that category).
              <br />• Purge pending checkouts older than 24 hours.
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#27272A]">
              <button
                ref={cancelBtnRef}
                type="button"
                onClick={() => setShowConfirm(false)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22] border border-[#27272A] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSyncExecute}
                className="btn-primary text-xs py-2 px-4"
              >
                Confirm &amp; Run
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Last Sync Result Badge */}
      {lastSyncResult && (
        <div className="mt-4 pt-3 border-t border-[#27272A] flex flex-wrap items-center justify-between text-xs text-[#8A8D93] gap-2 tabular-nums">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Last sync: <strong className="text-[#F4F4F5]">{lastSyncResult.expiredSubscriptions}</strong> expired,{" "}
              <strong className="text-[#F4F4F5]">{lastSyncResult.activatedQueuedSubscriptions}</strong> promoted,{" "}
              <strong className="text-[#F4F4F5]">{lastSyncResult.purgedStaleSubscriptions}</strong> purged.
            </span>
          </div>
          <span className="text-[11px] text-[#8A8D93]">
            {formatDateTime(lastSyncResult.syncedAt)}
          </span>
        </div>
      )}
    </div>
  );
}

export default SystemMaintenanceCard;
