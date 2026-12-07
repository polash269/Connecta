import React, { useState } from 'react';
import type { AvatarTone } from '../../types/connecta';
import { getInitials } from '../../utils/format';

interface AvatarProps {
  name: string;
  src?: string;
  tone?: AvatarTone;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  isOnline?: boolean;
  statusRing?: 'none' | 'unviewed' | 'viewed';
  statusSegments?: number;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, { box: string; text: string; dot: string; px: number }> = {
  xs: { box: 'w-8 h-8', text: 'text-[11px]', dot: 'w-2.5 h-2.5 border-[1.5px]', px: 32 },
  sm: { box: 'w-10 h-10', text: 'text-xs', dot: 'w-2.5 h-2.5 border-2', px: 40 },
  md: { box: 'w-12 h-12', text: 'text-sm', dot: 'w-3 h-3 border-2', px: 48 },
  lg: { box: 'w-14 h-14', text: 'text-base', dot: 'w-3.5 h-3.5 border-2', px: 56 },
  xl: { box: 'w-20 h-20', text: 'text-2xl', dot: 'w-4 h-4 border-2', px: 80 },
  '2xl': { box: 'w-28 h-28', text: 'text-3xl', dot: 'w-5 h-5 border-2', px: 112 },
};

const TONE_CLASSES: Record<AvatarTone, string> = {
  teal: 'bg-[#16A6A1]/15 text-[#0E7471] dark:bg-[#16A6A1]/25 dark:text-[#5EEAD4]',
  slate: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-100',
  indigo: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-200',
  emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-200',
  amber: 'bg-amber-100 text-amber-800 dark:bg-amber-900/45 dark:text-amber-200',
  rose: 'bg-rose-100 text-rose-700 dark:bg-rose-900/45 dark:text-rose-200',
  sky: 'bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-200',
};

export function Avatar({
  name,
  src,
  tone = 'teal',
  size = 'md',
  isOnline = false,
  statusRing = 'none',
  statusSegments = 1,
  className = '',
}: AvatarProps) {
  const [imgError, setImgError] = useState(false);
  const spec = SIZE_CLASSES[size];
  const showImage = Boolean(src) && !imgError;

  const ringPx = spec.px + 8;
  const radius = ringPx / 2 - 2;
  const circumference = 2 * Math.PI * radius;
  const segments = Math.max(1, Math.min(8, statusSegments));
  const gap = segments > 1 ? 5 : 0;
  const dash = segments > 1 ? (circumference - gap * segments) / segments : circumference;

  const inner = (
    <div
      className={`relative rounded-full overflow-hidden shrink-0 flex items-center justify-center font-display font-semibold select-none ${spec.box} ${
        showImage ? 'bg-slate-200 dark:bg-slate-800' : TONE_CLASSES[tone]
      }`}
    >
      {showImage ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className={spec.text}>{getInitials(name)}</span>
      )}
    </div>
  );

  if (statusRing !== 'none') {
    return (
      <div
        className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
        style={{ width: ringPx, height: ringPx }}
      >
        <svg
          width={ringPx}
          height={ringPx}
          viewBox={`0 0 ${ringPx} ${ringPx}`}
          className="absolute inset-0 -rotate-90"
          aria-hidden="true"
        >
          <circle
            cx={ringPx / 2}
            cy={ringPx / 2}
            r={radius}
            fill="none"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeDasharray={segments > 1 ? `${dash} ${gap}` : undefined}
            className={
              statusRing === 'unviewed'
                ? 'stroke-[#16A6A1]'
                : 'stroke-slate-300 dark:stroke-slate-600'
            }
          />
        </svg>
        {inner}
      </div>
    );
  }

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {inner}
      {isOnline && (
        <span
          title="Online"
          aria-label="Online"
          className={`absolute bottom-0 right-0 rounded-full bg-emerald-500 border-white dark:border-[#182234] ${spec.dot}`}
        />
      )}
    </div>
  );
}
