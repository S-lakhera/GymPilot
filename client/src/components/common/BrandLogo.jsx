import React from 'react';
import { cn } from '../../utils/cn.js';

const SIZE_MAP = {
  sm: {
    svg: 'w-7 h-7',
    text: 'text-base sm:text-lg',
    gap: 'gap-2',
  },
  md: {
    svg: 'w-9 h-9',
    text: 'text-xl',
    gap: 'gap-2.5',
  },
  lg: {
    svg: 'w-12 h-12',
    text: 'text-3xl',
    gap: 'gap-3',
  },
};

/**
 * GymForge Split Octagon Barbell-Anvil Brand Emblem & Wordmark.
 * Left half stark off-white (#F4F4F5) featuring dual weight collars + forging anvil silhouette;
 * right half Cherry Crimson (#C8102E) featuring dual collars + geometric G/F monogram strokes.
 *
 * @param {{ size?: 'sm'|'md'|'lg', showText?: boolean, className?: string }} props
 * @returns {JSX.Element}
 */
export function BrandLogo({ size = 'md', showText = true, className = '' }) {
  const styles = SIZE_MAP[size] || SIZE_MAP.md;

  return (
    <span className={cn('inline-flex items-center select-none', styles.gap, className)}>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={cn(
          'flex-shrink-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]',
          styles.svg
        )}
      >
        {/* Left Vertical Barbell Weight-Plate Collar Bars (#F4F4F5) */}
        <rect x="2.5" y="22" width="4" height="20" rx="1.4" fill="#F4F4F5" />
        <rect x="8" y="17.5" width="4" height="29" rx="1.4" fill="#F4F4F5" />

        {/* Right Vertical Barbell Weight-Plate Collar Bars (#C8102E) */}
        <rect x="52" y="17.5" width="4" height="29" rx="1.4" fill="#C8102E" />
        <rect x="57.5" y="22" width="4" height="20" rx="1.4" fill="#C8102E" />

        {/* Dark Octagonal Plate Backing */}
        <polygon
          points="22,11 42,11 50,19 50,45 42,53 22,53 14,45 14,19"
          fill="#0B0B0C"
          fillOpacity="0.92"
        />

        {/* Octagonal Outer Frame Left Half (#F4F4F5) */}
        <path
          d="M34.5 11.5 L22.2 11.5 L14.5 19.2 L14.5 44.8 L22.2 52.5 L28.5 52.5"
          stroke="#F4F4F5"
          strokeWidth="3.2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />

        {/* Octagonal Outer Frame Right Half (#C8102E) */}
        <path
          d="M36 11.5 L41.8 11.5 L49.5 19.2 L49.5 44.8 L41.8 52.5 L30.2 52.5"
          stroke="#C8102E"
          strokeWidth="3.2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />

        {/* Diagonal Center Forge Slash Accent */}
        <path
          d="M37 14 L27 50"
          stroke="#27272A"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Left Interior: Stylized Forging Anvil Silhouette (#F4F4F5) */}
        <path
          d="M18.2 26.5 L29.2 26.5 L29.2 30.2 L26.6 30.2 L26.6 35.8 L28.8 39.2 L19.6 39.2 L21.8 35.8 L21.8 31.2 C19.5 30.8 17.6 29.2 18.2 26.5 Z"
          fill="#F4F4F5"
        />

        {/* Right Interior: Geometric G/F Monogram Strokes (#C8102E) */}
        <path
          d="M45.2 24.5 L37.2 24.5 L35.2 27.2 L35.2 38.8 L37.2 41.2 L45 41.2 L45 33.8 L40.2 33.8"
          stroke="#C8102E"
          strokeWidth="2.8"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M39.5 29.5 L45.2 29.5"
          stroke="#F4F4F5"
          strokeWidth="2.2"
          strokeLinecap="square"
        />
      </svg>

      {showText && (
        <span
          className={cn(
            'font-display italic font-extrabold tracking-wider uppercase leading-none',
            styles.text
          )}
        >
          <span className="text-[#F4F4F5]">GYM</span>
          <span className="text-[#C8102E]">FORGE</span>
        </span>
      )}
    </span>
  );
}

export default BrandLogo;
