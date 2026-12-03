import React from 'react';
import type { Metadata } from 'next';
import { safeNext } from '@/lib/media-kit-auth';

export const metadata: Metadata = {
  title: { absolute: 'Media kit access | 99Sweepstakes' },
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ next?: string; error?: string }>;
}

/** Password form for the media kit (no basic-auth popup). */
export default async function MediaKitAccessPage({ searchParams }: Props) {
  const { next, error } = await searchParams;
  const target = safeNext(next);
  return (
    <div className="mx-auto max-w-[440px] px-4 py-12">
      <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card-solid)] p-6">
        <h1 className="font-['Outfit'] text-2xl font-black text-white">Media kit</h1>
        <p className="mt-2 font-['Inter'] text-[15px] text-[var(--text-body)]">
          This page is private. Enter the password to continue. Press requests:{' '}
          <a
            href="mailto:press@99sweepstakes.com"
            className="font-semibold text-[var(--accent)] underline"
          >
            press@99sweepstakes.com
          </a>
          .
        </p>
        <form method="post" action="/api/media-kit-access" className="mt-5 space-y-3">
          <input type="hidden" name="next" value={target} />
          <label
            htmlFor="mk-password"
            className="block font-['Inter'] text-sm font-semibold text-white"
          >
            Password
          </label>
          <input
            id="mk-password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'mk-error' : undefined}
            className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-input)] px-4 py-3 font-['Inter'] text-white"
          />
          {error && (
            <p
              id="mk-error"
              role="alert"
              className="font-['Inter'] text-sm font-semibold text-[var(--danger-text)]"
            >
              Wrong password. Please try again.
            </p>
          )}
          <button
            type="submit"
            className="w-full rounded-full bg-[var(--gold)] px-5 py-3 font-['Inter'] font-bold text-[var(--on-gold)]"
          >
            Open media kit
          </button>
        </form>
      </div>
    </div>
  );
}
