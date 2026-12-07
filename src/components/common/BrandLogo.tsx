import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 28, text: 'text-lg' },
  md: { icon: 36, text: 'text-xl' },
  lg: { icon: 52, text: 'text-3xl' },
  xl: { icon: 72, text: 'text-4xl' },
};

/**
 * Original CONNECTA geometric brand mark:
 * Two interlocking C-arcs symbolizing calm, direct 1:1 personal connection.
 */
export function BrandLogo({
  size = 'md',
  showWordmark = true,
  className = '',
}: BrandLogoProps) {
  const { icon, text } = SIZE_MAP[size];

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={icon}
        height={icon}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="18" fill="#16A6A1" />
        <rect
          x="1"
          y="1"
          width="62"
          height="62"
          rx="17"
          stroke="white"
          strokeOpacity="0.16"
          strokeWidth="2"
        />
        {/* Left arc */}
        <path
          d="M36 20.5C32.7 17.7 28.4 16.5 23.9 17.4C17.4 18.7 12.6 24.4 12.6 31.3C12.6 39.2 19 45.6 26.9 45.6C30.4 45.6 33.6 44.3 36.1 42.2"
          stroke="white"
          strokeWidth="4.8"
          strokeLinecap="round"
        />
        {/* Right interlocking arc */}
        <path
          d="M28 43.5C31.3 46.3 35.6 47.5 40.1 46.6C46.6 45.3 51.4 39.6 51.4 32.7C51.4 24.8 45 18.4 37.1 18.4C33.6 18.4 30.4 19.7 27.9 21.8"
          stroke="#CCFBF1"
          strokeWidth="4.8"
          strokeLinecap="round"
        />
        {/* Central connection bridge node */}
        <circle cx="32" cy="32" r="4.2" fill="white" />
      </svg>

      {showWordmark && (
        <span
          className={`font-display font-bold tracking-[-0.03em] text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 ${text}`}
        >
          CONNECTA
        </span>
      )}
    </div>
  );
}
