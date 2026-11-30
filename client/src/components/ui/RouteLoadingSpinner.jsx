import React from 'react';
import { Dumbbell } from 'lucide-react';

/**
 * Branded loading spinner fallback rendered inside React Suspense
 * during route lazy-chunk loading.
 *
 * @param {{ fullScreen?: boolean }} props
 * @returns {JSX.Element}
 */
export function RouteLoadingSpinner({ fullScreen = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center p-8 ${
        fullScreen ? 'min-h-screen bg-[#0B0B0C]' : 'min-h-[50vh] w-full'
      }`}
    >
      <div className="relative flex items-center justify-center">
        {/* Outer glowing pulsing ring */}
        <div className="w-14 h-14 rounded-xl bg-[#141416] border border-[#C8102E]/30 animate-pulse flex items-center justify-center">
          <Dumbbell className="w-7 h-7 text-[#C8102E] animate-bounce" />
        </div>
        {/* Rotating border spinner */}
        <div className="absolute inset-0 w-14 h-14 rounded-xl border-2 border-transparent border-t-[#C8102E] animate-spin" />
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-[#8A8D93]">
        Loading GymForge...
      </p>
    </div>
  );
}

export default RouteLoadingSpinner;
