import React from 'react';
import { BrandLogo } from './BrandLogo.jsx';

/**
 * Branded Splash / Loading screen for initial application load and session restoration.
 */
export function SplashLoader({ message = 'Loading GymForge...' }) {
  return (
    <div className="min-h-screen bg-[#0B0B0C] flex flex-col items-center justify-center p-4">
      <div className="relative flex items-center justify-center mb-6">
        {/* Pulsing Cherry Crimson Glow */}
        <div className="absolute w-24 h-24 rounded-full bg-[#C8102E]/20 animate-ping opacity-75" />
        <div className="relative w-16 h-16 rounded-xl bg-[#141416] border border-[#27272A] flex items-center justify-center shadow-[0_0_24px_rgba(200,16,46,0.2)]">
          <BrandLogo size="lg" showText={false} className="animate-pulse" />
        </div>
      </div>

      <div className="text-center">
        <h1 className="text-3xl font-display italic font-extrabold text-[#F4F4F5] tracking-normal uppercase mb-2">
          GYM<span className="text-[#C8102E]">FORGE</span>
        </h1>
        <p className="text-[#8A8D93] text-sm font-medium animate-pulse">
          {message}
        </p>
      </div>
    </div>
  );
}

export default SplashLoader;
