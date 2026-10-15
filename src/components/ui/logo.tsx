import React from 'react';
import Link from 'next/link';

export interface LogoProps {
  size?: 36 | 40 | 48;
  showWordmark?: boolean;
  className?: string;
  wordmarkClassName?: string;
}

/** 99SweepStakes brand logo: interlocking "99" infinity mark + wordmark. */
export const Logo: React.FC<LogoProps> = ({
  size = 40,
  showWordmark = true,
  className = '',
  wordmarkClassName = '',
}) => {
  const wordmarkSize = size === 36 ? 'text-[15px]' : size === 48 ? 'text-[19px]' : 'text-[17px]';
  const width = Math.round((size * 128) / 112);

  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2.5 transition-opacity duration-150 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[var(--gold)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)] focus-visible:outline-none ${className}`}
      aria-label="99sweepstakes Home"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/99-mark.svg" alt="" width={width} height={size} style={{ width, height: size }} />
      {showWordmark && (
        <span
          className={`hidden font-[family-name:var(--font-outfit)] font-semibold uppercase tracking-[0.18em] text-white sm:inline ${wordmarkSize} ${wordmarkClassName}`}
        >
          99SweepStakes
        </span>
      )}
    </Link>
  );
};
