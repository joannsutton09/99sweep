import React from 'react';
import Link from 'next/link';
import { author, AUTHOR_PATH } from '@/content/authors';

/** Initials avatar (no photo has been supplied for the author). */
export function AuthorAvatar({ size = 56 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--primary-hover)] font-['Outfit'] font-black text-white"
    >
      {author.initials}
    </span>
  );
}

const dateLabel = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

/** "Written & reviewed by" block shown at the end of every guide and blog post. */
export function AuthorBox({ dateModified }: { dateModified: string }) {
  return (
    <aside
      aria-label="About the author"
      className="mt-12 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card-solid)] p-5 sm:p-6"
    >
      <div className="flex items-start gap-4">
        <AuthorAvatar />
        <div className="min-w-0">
          <p className="font-['Inter'] text-xs font-bold tracking-wide text-[var(--accent)]">
            WRITTEN &amp; REVIEWED BY
          </p>
          <p className="mt-1 font-['Outfit'] text-lg font-extrabold text-white">
            <Link href={AUTHOR_PATH} rel="author" className="hover:underline">
              {author.name}
            </Link>
          </p>
          <p className="mt-2 font-['Inter'] text-[15px] leading-relaxed text-[var(--text-body)]">
            {author.shortBio}
          </p>
          <p className="mt-3 font-['Inter'] text-sm text-[var(--text-body)]">
            Last updated <time dateTime={dateModified}>{dateLabel(dateModified)}</time> ·{' '}
            <Link
              href="/about#editorial-policy"
              className="font-semibold text-[var(--primary-text)] hover:underline"
            >
              How we write and review
            </Link>
          </p>
        </div>
      </div>
    </aside>
  );
}
