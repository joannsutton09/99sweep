import React from 'react';
import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo';
import { pageSeo } from '@/content/seo';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Pill } from '@/components/ui/pill';
import { rulesInPractice, rulesSections } from '@/content/rules';
import { GuideText } from '@/components/guides/guide-text';
import { gamesCatalogue } from '@/content/games-data';

const SITE = 'https://99sweepstakes.com';

export const metadata: Metadata = buildMetadata({ ...pageSeo.rules });

export default function RulesPage() {
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Game Rules', item: `${SITE}/rules` },
    ],
  };

  return (
    <div className="pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <div className="mx-auto max-w-[900px] px-6 pt-4">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Game Rules' }]} />
      </div>
      <section className="mx-auto max-w-[900px] px-6 pt-4 text-center">
        <div className="flex justify-center">
          <Pill tint="purple">House Rules</Pill>
        </div>
        <h1 className="mt-4 font-['Outfit'] text-4xl font-black tracking-tight text-[var(--text-strong)] sm:text-5xl">
          Sweepstakes Game Rules
        </h1>
        <p className="mx-auto mt-4 max-w-[640px] font-['Inter'] text-base text-[var(--text-body)] sm:text-lg">
          These sweepstakes game rules apply equally to every game on 99Sweepstakes, from bonuses
          and cash-outs to redemptions. See{' '}
          <Link href="/games" className="font-bold text-[var(--accent)] underline">
            all sweepstakes games
          </Link>{' '}
          covered below.
        </p>
        <nav
          aria-label="Rules sections"
          className="royale-chips -mx-6 mt-6 flex gap-2 overflow-x-auto px-6 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0"
        >
          {rulesSections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-[var(--border-strong)] px-4 font-['Inter'] text-[14px] font-bold whitespace-nowrap text-[var(--text-heading)] hover:text-white"
            >
              {s.title}
            </a>
          ))}
        </nav>
      </section>

      <section className="mx-auto mt-10 flex max-w-[900px] flex-col gap-6 px-6">
        {rulesSections.map((section) => (
          <article
            key={section.id}
            id={section.id}
            className="glass-card-strong scroll-mt-28 rounded-[24px] p-7 sm:p-9"
          >
            <h2 className="font-['Outfit'] text-2xl font-black text-white sm:text-[28px]">
              {section.title}
            </h2>
            {section.intro && (
              <p className="mt-3 font-['Inter'] text-[17px] leading-relaxed text-[var(--text-heading)]">
                {section.intro}
              </p>
            )}
            <ul className="mt-4 list-disc space-y-2 pl-5 font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body)] marker:text-[var(--accent)]">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
        <div className="glass-card rounded-[24px] p-7 sm:p-9">
          <h2 className="font-['Outfit'] text-xl font-black text-white">These rules in practice</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body)] marker:text-[var(--accent)]">
            {rulesInPractice.map((line) => (
              <li key={line}>
                <GuideText text={line} linkClassName="font-bold text-[var(--accent)] underline" />
              </li>
            ))}
          </ul>
        </div>
        <div className="glass-card rounded-[24px] p-7 sm:p-9">
          <h2 className="font-['Outfit'] text-xl font-black text-white">
            Sweepstakes games covered by these rules
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {gamesCatalogue.map((g) => (
              <li key={g.slug}>
                <Link
                  href={`/games/${g.slug}`}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-strong)] px-4 font-['Inter'] text-[14px] font-bold text-[var(--text-heading)] hover:text-white"
                >
                  {g.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
