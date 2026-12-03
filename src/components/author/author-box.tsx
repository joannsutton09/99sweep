import React from 'react';
import Link from 'next/link';
import { author, AUTHOR_IMAGE, AUTHOR_PATH } from '@/content/authors';

/** Author headshot. Pre-sized square WebP files, so no image optimizer round trip. */
export function AuthorAvatar({ size = 56, lazy = true }: { size?: number; lazy?: boolean }) {
  const srcSet =
    size <= 48
      ? `${AUTHOR_IMAGE.small} 96w`
      : size <= 96
        ? `${AUTHOR_IMAGE.small} 96w, ${AUTHOR_IMAGE.small2x} 192w`
        : `${AUTHOR_IMAGE.small2x} 192w, ${AUTHOR_IMAGE.medium} 400w, ${AUTHOR_IMAGE.large} 500w`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={size <= 96 ? AUTHOR_IMAGE.small2x : AUTHOR_IMAGE.medium}
      srcSet={srcSet}
      sizes={`${size}px`}
      width={size}
      height={size}
      alt={author.name}
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
      style={{ width: size, height: size }}
      className="shrink-0 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card-solid)] object-cover"
    />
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
