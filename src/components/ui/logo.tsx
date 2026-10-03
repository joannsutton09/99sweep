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
      className={`inline-flex items-center gap-3 transition-opacity duration-150 hover:opacity-95 focus-visible:ring-2 focus-visible:ring-[var(--gold)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)] focus-visible:outline-none ${className}`}
      aria-label="99sweepstakes Home"
    >
      <div
        className={`relative flex items-center justify-center overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-card-solid)] shadow-[0_0_18px_rgba(124,61,255,0.45)] ${radius}`}
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 120 120" className="h-full w-full" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`shieldGrad-${size}`} x1="0" y1="0" x2="120" y2="120">
              <stop offset="0%" style={{ stopColor: 'var(--surface-raised)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--bg-deep)' }} />
            </linearGradient>
            <linearGradient id={`neonCyan-${size}`} x1="0" y1="0" x2="100%" y2="100%">
              <stop offset="0%" style={{ stopColor: 'var(--text-heading)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--primary-text)' }} />
            </linearGradient>
            <linearGradient id={`goldGrad-${size}`} x1="0" y1="0" x2="100%" y2="100%">
              <stop offset="0%" style={{ stopColor: 'var(--gold)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--gold-deep)' }} />
            </linearGradient>
          </defs>
          <path
            d="M60 6 L106 24 C106 72 60 114 60 114 C60 114 14 72 14 24 Z"
            fill={`url(#shieldGrad-${size})`}
            stroke="var(--primary-hover)"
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
            fill="var(--on-gold)"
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
