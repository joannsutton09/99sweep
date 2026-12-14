import React from 'react';
import Link from 'next/link';

export interface LogoProps {
  size?: 36 | 40 | 48;
  showWordmark?: boolean;
  className?: string;
  wordmarkClassName?: string;
}

// Exact approved brand art (raster crops of the approved logo sheet).
const LOCKUP = { src: '/brand/99-logo-horizontal-560.webp', w: 1594, h: 282 };
const MARK = { src: '/brand/99-mark-small-168.webp', w: 398, h: 282 };

/** 99Sweepstakes brand logo: approved horizontal lockup; mark-only below sm. */
export const Logo: React.FC<LogoProps> = ({ size = 40, showWordmark = true, className = '' }) => {
  const markW = Math.round((size * MARK.w) / MARK.h);
  const lockW = Math.round((size * LOCKUP.w) / LOCKUP.h);

  return (
    <Link
      href="/"
      className={`inline-flex min-h-[44px] min-w-[44px] items-center transition-opacity duration-150 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[var(--gold)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)] focus-visible:outline-none ${className}`}
      aria-label="99Sweepstakes home"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={MARK.src}
        alt="99Sweepstakes logo"
        width={markW}
        height={size}
        style={{ width: markW, height: size }}
        className={showWordmark ? 'sm:hidden' : ''}
      />
      {showWordmark && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={LOCKUP.src}
          alt="99Sweepstakes logo"
          width={lockW}
          height={size}
          style={{ width: lockW, height: size }}
          className="hidden sm:block"
          decoding="async"
        />
      )}
    </Link>
  );
};
