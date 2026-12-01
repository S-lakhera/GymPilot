import React from 'react';
import { cn } from '../../utils/cn.js';

const SIZE_MAP = {
  sm: {
    svg: 'w-8 h-8',
    text: 'text-xl sm:text-2xl',
    gap: 'gap-2',
  },
  md: {
    svg: 'w-10 h-10',
    text: 'text-2xl lg:text-[26px]',
    gap: 'gap-2.5',
  },
  lg: {
    svg: 'w-14 h-14',
    text: 'text-3xl sm:text-4xl',
    gap: 'gap-3',
  },
};

/**
 * GymForge Split Octagon Barbell-Anvil Brand Emblem & Wordmark.
 * Left half stark off-white (#FAFAFA / #D4D4D8) featuring dual weight collars + forging anvil silhouette;
 * right half Cherry Crimson (#E01536 / #C8102E / #8F091F) featuring dual collars + stylized F/G monogram.
 *
 * @param {{ size?: 'sm'|'md'|'lg', showText?: boolean, className?: string }} props
 * @returns {JSX.Element}
 */
export function BrandLogo({ size = 'md', showText = true, className = '' }) {
  const styles = SIZE_MAP[size] || SIZE_MAP.md;

  return (
    <span className={cn('inline-flex items-center select-none', styles.gap, className)}>
      <svg
        viewBox="0 0 350 350"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={cn(
          'flex-shrink-0 drop-shadow-[0_4px_12px_rgba(0,0,0,0.75)]',
          styles.svg
        )}
      >
        {/* LEFT SILVER-WHITE HALF: Weight Plates + Split Octagon + Anvil */}
        <polygon
          points="21,151 29,151 29,199 21,199 18,196 18,154"
          fill="#D4D4D8"
        />
        <polygon
          points="21,151 26,151 26,193 21,193 18,191 18,154"
          fill="#FFFFFF"
        />

        <polygon
          points="37,134 49,134 49,215 37,215 34,212 34,137"
          fill="#D4D4D8"
        />
        <polygon
          points="37,134 45,134 45,209 37,209 34,207 34,137"
          fill="#F4F4F5"
        />

        {/* Left Octagon Rim */}
        <path
          d="M214 55 L124 55 L57 118 L57 233 L124 298 L135 275 L81 221 L81 155 C73 147 69 137 69 127 L86 127 L134 79 L203 79 Z"
          fill="#D4D4D8"
        />
        <path
          d="M209 55 L124 55 L57 118 L57 233 L124 293 L129 283 L69 224 L69 127 L76 127 L128 69 L205 69 Z"
          fill="#FAFAFA"
        />

        {/* Left Forging Anvil Silhouette with true cutout step notch */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M201 93 L176 126 L142 126 L142 136 L78 136 C86 157 109 169 135 170 L140 170 C153 186 140 208 119 217 L119 233 L146 233 L155 223 L163 195 Z M146 133 L176 133 L153 140 L146 165 Z"
          fill="#FAFAFA"
        />
        <path
          d="M78 136 C86 157 109 169 135 170 L135 157 C113 156 94 148 78 136 Z"
          fill="#D4D4D8"
        />
        <polygon
          points="139,217 152,208 155,223 146,233 139,233"
          fill="#D4D4D8"
        />

        {/* RIGHT CRIMSON HALF: Diagonal Spine + F/G Monogram + Weight Plates */}
        <path
          d="M224 55 L289 121 L255 121 L227 93 L209 133 L290 133 L278 149 L241 149 C218 153 201 169 199 189 C197 205 206 217 219 223 L233 223 L233 241 L207 241 L188 223 L175 235 L139 297 Z"
          fill="#C8102E"
        />
        <polygon points="231,70 289,121 255,121 227,93" fill="#8F091F" />
        <polygon points="213,133 290,133 284,139 211,139" fill="#E01536" />
        <polygon points="211,143 282,143 278,149 241,149 209,147" fill="#8F091F" />
        <polygon
          points="225,223 233,223 233,241 207,241 188,223 196,215 210,232 225,232"
          fill="#8F091F"
        />
        <polygon points="224,55 231,70 148,285 139,297" fill="#E01536" />

        {/* Lower G + Bottom Octagon Rim */}
        <polygon
          points="213,193 241,165 288,165 288,233 224,297 149,297 163,272 213,272 262,223 262,193"
          fill="#8F091F"
        />
        <polygon
          points="277,175 288,165 288,233 224,297 149,297 156,285 218,285 277,227"
          fill="#C8102E"
        />
        <polygon
          points="213,193 241,165 288,165 277,175 245,175 227,193"
          fill="#E01536"
        />

        {/* Right Weight Plates */}
        <polygon
          points="299,134 311,134 314,137 314,212 311,215 299,215"
          fill="#A60B24"
        />
        <polygon
          points="302,134 311,134 314,137 314,209 311,211 302,211"
          fill="#E01536"
        />
        <polygon
          points="319,151 327,151 330,154 330,196 327,199 319,199"
          fill="#A60B24"
        />
        <polygon
          points="321,151 327,151 330,154 330,193 327,195 321,195"
          fill="#E01536"
        />
      </svg>

      {showText && (
        <span
          className={cn(
            'font-display italic font-extrabold tracking-[0.04em] uppercase leading-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]',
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
