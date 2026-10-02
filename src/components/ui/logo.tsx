import React from 'react';
import Link from 'next/link';

export interface LogoProps {
  size?: 36 | 40 | 48;
  showWordmark?: boolean;
  className?: string;
  wordmarkClassName?: string;
}

export const Logo: React.FC<LogoProps> = ({
  size = 40,
  showWordmark = true,
  className = '',
  wordmarkClassName = '',
}) => {
  const radius = size >= 48 ? 'rounded-[10px]' : size >= 40 ? 'rounded-[8px]' : 'rounded-[6px]';
  const wordmarkSize = size === 36 ? 'text-[18px]' : size === 48 ? 'text-[22px]' : 'text-[20px]';

  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-3 transition-opacity duration-150 hover:opacity-95 focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)] focus-visible:outline-none ${className}`}
      aria-label="99sweepstakes Home"
    >
      <div
        className={`relative flex items-center justify-center overflow-hidden border border-[var(--border-strong)] bg-[#12121E] shadow-sm ${radius}`}
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 120 120" className="h-full w-full" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`shieldGrad-${size}`} x1="0" y1="0" x2="120" y2="120">
              <stop offset="0%" stopColor="#1E1E38" />
              <stop offset="100%" stopColor="#0E0E18" />
            </linearGradient>
            <linearGradient id={`neonCyan-${size}`} x1="0" y1="0" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00F0FF" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
            <linearGradient id={`goldGrad-${size}`} x1="0" y1="0" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <path
            d="M60 6 L106 24 C106 72 60 114 60 114 C60 114 14 72 14 24 Z"
            fill={`url(#shieldGrad-${size})`}
            stroke="#7C3AED"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <text
            x="60"
            y="65"
            textAnchor="middle"
            fontFamily="var(--font-outfit), sans-serif"
            fontWeight="900"
            fontSize="46"
            fill={`url(#neonCyan-${size})`}
            letterSpacing="-1"
          >
            99
          </text>
          <rect x="20" y="74" width="80" height="18" rx="4" fill={`url(#goldGrad-${size})`} />
          <text
            x="60"
            y="87"
            textAnchor="middle"
            fontFamily="var(--font-inter), sans-serif"
            fontWeight="800"
            fontSize="8.5"
            fill="#0A0A0F"
            letterSpacing="1.5"
          >
            SWEEPSTAKES
          </text>
        </svg>
      </div>
      {showWordmark && (
        <span
          className={`font-['Outfit'] font-black tracking-tight text-[var(--text-strong)] ${wordmarkSize} ${wordmarkClassName}`}
        >
          99sweepstakes
        </span>
      )}
    </Link>
  );
};
