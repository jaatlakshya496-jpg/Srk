import React, { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface AiFaceAvatarProps {
  size?: 'sm' | 'md' | 'lg';
  thinking?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
  lg: 'h-10 w-10',
};

export const AiFaceAvatar: React.FC<AiFaceAvatarProps> = ({
  size = 'md',
  thinking = false,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const bgGradId = `ai-bg-${uid}`;
  const skinGradId = `ai-skin-${uid}`;

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${SIZE_CLASSES[size]} ${className}`}
    >
      {thinking && !prefersReducedMotion && (
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute -inset-0.5 rounded-full border border-dashed border-[#C7A46A]/80"
        />
      )}
      <svg
        viewBox="0 0 64 64"
        className="h-full w-full overflow-hidden rounded-full border border-[#C7A46A]/80 shadow-inner"
      >
        <defs>
          <radialGradient id={bgGradId} cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#2A241B" />
            <stop offset="100%" stopColor="#111111" />
          </radialGradient>
          <linearGradient id={skinGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E6C9A8" />
            <stop offset="100%" stopColor="#CCA47C" />
          </linearGradient>
        </defs>

        {/* Backdrop medallion */}
        <circle cx="32" cy="32" r="32" fill={`url(#${bgGradId})`} />

        {/* Subtle AI geometric halo ring */}
        <circle
          cx="32"
          cy="32"
          r="27"
          fill="none"
          stroke="#C7A46A"
          strokeOpacity="0.22"
          strokeWidth="0.9"
        />

        {/* Collar & shoulders */}
        <path
          d="M15 62 C16.5 52, 23 48, 32 48 C41 48, 47.5 52, 49 62 Z"
          fill="#171717"
        />
        <path
          d="M25.5 48.5 L32 56.5 L38.5 48.5"
          fill="none"
          stroke="#C7A46A"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Neck */}
        <path
          d="M27.5 42.5 L27.5 50.5 C27.5 52.5, 36.5 52.5, 36.5 50.5 L36.5 42.5 Z"
          fill="#C29A72"
        />

        {/* Ears & subtle AI gold temple node */}
        <ellipse cx="19.5" cy="32" rx="2.3" ry="3.8" fill="#CCA47C" />
        <ellipse cx="44.5" cy="32" rx="2.3" ry="3.8" fill="#CCA47C" />
        <circle cx="45.2" cy="31.5" r="1.5" fill="#C7A46A" />
        <path
          d="M45.2 31.5 L45.2 26.5"
          stroke="#C7A46A"
          strokeWidth="1"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />

        {/* Face silhouette */}
        <path
          d="M20.5 26 C20.5 17.5, 43.5 17.5, 43.5 26 L43 34.5 C42.5 41.5, 37.5 46.5, 32 46.5 C26.5 46.5, 21.5 41.5, 21 34.5 Z"
          fill={`url(#${skinGradId})`}
        />

        {/* Sculpted pompadour & tapered fade haircut */}
        <path
          d="M19.5 28 C18.5 21, 22 12.5, 32.5 11.5 C41 10.7, 46.5 16.5, 44.5 27.5 C43.5 23, 41 20.5, 36.5 20.2 C30.5 19.8, 24.5 20.8, 21 24.5 Z"
          fill="#121212"
        />
        {/* Gold sheen highlight on pompadour wave */}
        <path
          d="M23.5 17.5 C28 14.2, 35.5 13.8, 40.5 17"
          fill="none"
          stroke="#C7A46A"
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeOpacity="0.7"
        />

        {/* Eyebrows */}
        <path
          d="M24 27.2 Q26.8 25.8 29.5 26.9"
          fill="none"
          stroke="#191919"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M34.5 26.9 Q37.2 25.8 40 27.2"
          fill="none"
          stroke="#191919"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Expressive eyes with subtle blink */}
        <g className="ai-eye-blink">
          <ellipse cx="26.8" cy="30.2" rx="1.65" ry="1.8" fill="#141414" />
          <circle cx="27.3" cy="29.6" r="0.55" fill="#F5F5F5" />
          <ellipse cx="37.2" cy="30.2" rx="1.65" ry="1.8" fill="#141414" />
          <circle cx="37.7" cy="29.6" r="0.55" fill="#F5F5F5" />
        </g>

        {/* Subtle nose line */}
        <path
          d="M32 29.5 L31.5 35 L33.2 35.5"
          fill="none"
          stroke="#A87E57"
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Groomed boxed beard & mustache */}
        <path
          d="M21 33.5 C21.5 41.2, 26.5 46.8, 32 46.8 C37.5 46.8, 42.5 41.2, 43 33.5 L41.5 34.5 C40.5 39, 37.5 42.2, 32 42.2 C26.5 42.2, 23.5 39, 22.5 34.5 Z"
          fill="#151515"
        />
        <path
          d="M27.2 38.2 Q32 36.8 36.8 38.2"
          fill="none"
          stroke="#151515"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Warm confident smile */}
        <path
          d="M28.8 40 Q32 42 35.2 40"
          fill="none"
          stroke="#F5F5F5"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeOpacity="0.9"
        />
      </svg>
    </span>
  );
};
