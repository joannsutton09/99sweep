import React from 'react';
import Link from 'next/link';
import { guides, GUIDES_PATH } from '@/content/guides';
import { GuideText } from '@/components/guides/guide-text';

/**
 * Crawlable list of player guides for hub pages (/games, /blog). Each guide is linked
 * once by its own title; the intro carries the single link to the /guides hub.
 */
export function GuidesStrip({
  heading,
  intro,
  id = 'player-guides',
}: {
  heading: string;
  /** Intro sentence with [label](/path) links (should include one /guides link). */
  intro: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="mx-auto mt-16 max-w-[1140px] px-6"
    >
      <h2
        id={`${id}-heading`}
        className="text-center font-['Outfit'] text-2xl font-extrabold text-[var(--text-heading)] sm:text-3xl"
      >
        {heading}
      </h2>
      <p className="mx-auto mt-3 max-w-[720px] text-center font-['Inter'] text-[15px] leading-relaxed text-[var(--text-body)]">
        <GuideText text={intro} linkClassName="font-bold text-[var(--accent)] underline" />
      </p>
      <ul className="mt-6 grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
        {guides.map((g) => (
          <li key={g.slug} className="royale-card rounded-2xl p-5">
            <Link href={`${GUIDES_PATH}/${g.slug}`} className="block">
              <h3 className="font-['Outfit'] text-lg font-extrabold text-white">{g.title}</h3>
              <p className="text-royale-muted mt-1 text-sm">{g.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
