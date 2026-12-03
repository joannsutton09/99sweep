import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import '../media-kit.css';
import { trackerDirectories, UTM_TEMPLATE } from '@/data/media-kit';

export const metadata: Metadata = {
  title: { absolute: 'Directory submission tracker (private) | 99Sweepstakes' },
  robots: { index: false, follow: false, nocache: true },
  alternates: { canonical: 'https://99sweepstakes.com/media-kit/tracker' },
};

const COLS = [
  'Directory',
  'URL',
  'Date submitted',
  'Status',
  'Listing URL',
  'Login email',
  'Notes',
];

/**
 * Private working sheet (noindex, disallowed in robots.txt, not in the sitemap).
 * Seeded with directory names only. Record real submissions here (edit this file) or in a
 * private sheet; never put passwords here.
 */
export default function TrackerPage() {
  return (
    <div id="media-kit" className="mk mx-auto max-w-[1180px] px-4 py-6 sm:rounded-3xl sm:px-6">
      <h1 className="font-['Outfit'] text-3xl font-black">Directory submission tracker</h1>
      <p className="mk-muted mt-2 text-[15px]">
        Private (noindex). Seeded with directory names only. Link format:{' '}
        <code className="mk-value">{UTM_TEMPLATE}</code>. Facts for every form:{' '}
        <Link href="/media-kit">media kit</Link>.
      </p>
      <div className="mk-card mt-6 overflow-x-auto">
        <table id="submission-tracker">
          <thead>
            <tr>
              {COLS.map((c) => (
                <th key={c} scope="col" className="whitespace-nowrap">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-[14px]">
            {trackerDirectories.map((d) => (
              <tr key={d}>
                <th scope="row">{d}</th>
                {COLS.slice(1).map((c) => (
                  <td key={c} className="mk-muted">
                    –
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
