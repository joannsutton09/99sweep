import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { BreadcrumbJsonLd } from '@/components/seo/json-ld';
import { buildMetadata, breadcrumbItems } from '@/lib/seo';
import { guides, GUIDES_PATH } from '@/content/guides';

// The full /guides hub is planned for week 9. Until then this minimal index stays
// out of search results (noindex) and out of the sitemap; each guide is indexable.
export const metadata: Metadata = buildMetadata({
  path: GUIDES_PATH,
  title: 'Sweepstakes Game Guides | 99Sweepstakes',
  description:
    'Plain-English guides to sweepstakes games: how fish table games work, what a sweepstakes casino is, how to add money to Fire Kirin and Juwa 777 vs Juwa 2.0.',
  noindex: true,
});

export default function GuidesIndexPage() {
  return (
    <div className="pb-24">
      <BreadcrumbJsonLd items={breadcrumbItems([{ name: 'Guides', path: GUIDES_PATH }])} />
      <div className="mx-auto max-w-[860px] px-4 pt-4 sm:px-6">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Guides' }]} />
      </div>
      <section className="mx-auto max-w-[860px] px-4 pt-2 sm:px-6">
        <h1 className="font-['Outfit'] text-3xl leading-tight font-black tracking-tight text-white sm:text-5xl">
          Sweepstakes Game Guides
        </h1>
        <p className="text-royale-muted mt-3 text-[17px] leading-relaxed">
          Plain-English guides to help you understand sweepstakes games before you play. For the
          rules that apply to every game, see the{' '}
          <Link href="/rules" className="text-royale-gold font-bold underline">
            game rules
          </Link>
          .
        </p>
        <ul className="mt-8 grid gap-4">
          {guides.map((g) => (
            <li key={g.slug} className="royale-card rounded-2xl p-5">
              <Link href={`${GUIDES_PATH}/${g.slug}`} className="block">
                <h2 className="font-['Outfit'] text-xl font-extrabold text-white">{g.title}</h2>
                <p className="text-royale-muted mt-1 text-[15px]">{g.summary}</p>
                <p className="text-royale-muted mt-2 inline-flex items-center gap-1 text-sm">
                  <Clock className="h-4 w-4" aria-hidden /> {g.readingMinutes} min read
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
