import React from 'react';
import { RefreshCw, X } from 'lucide-react';
import { usePwa } from '../../hooks/usePwa.js';

/**
 * Floating update notification prompt.
 *
 * Appears when the Service Worker detects a new version is waiting to activate.
 */
export function PwaUpdatePrompt() {
  const { needRefresh, updateApp, dismissUpdate } = usePwa();

  if (!needRefresh) {
    return null;
  }

  return (
    <div
      role="alert"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[9990] max-w-sm w-[calc(100vw-2rem)] sm:w-auto bg-[#141416]/95 border border-[#C8102E]/40 rounded-xl p-4 shadow-2xl backdrop-blur-md animate-slide-in"
    >
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-[#1E1E22] border border-[#27272A] text-[#C8102E] flex-shrink-0 mt-0.5">
          <RefreshCw className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-[#F4F4F5]">
            Update Available
          </h4>
          <p className="text-xs text-[#8A8D93] mt-0.5 leading-relaxed">
            A new version of GymPilot is ready. Update now for the latest features and optimizations.
          </p>

          <div className="flex items-center gap-2 mt-3">
            <button
              type="button"
              onClick={updateApp}
              className="px-3 py-1.5 rounded-lg bg-[#C8102E] text-white hover:bg-[#E01536] text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
            >
              Update Now
            </button>
            <button
              type="button"
              onClick={dismissUpdate}
              className="px-3 py-1.5 rounded-lg bg-[#1E1E22] hover:bg-[#27272A] text-[#8A8D93] hover:text-[#F4F4F5] text-xs font-medium border border-[#27272A] transition-colors focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
            >
              Later
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={dismissUpdate}
          className="text-[#8A8D93] hover:text-[#F4F4F5] p-1 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[#C8102E] flex-shrink-0"
          aria-label="Dismiss update"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default PwaUpdatePrompt;
