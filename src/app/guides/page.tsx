import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { FeatureImage } from '@/components/ui/feature-image';
import { GuideText } from '@/components/guides/guide-text';
import { BreadcrumbJsonLd, FaqPageJsonLd, SITE_ORIGIN, WEBSITE_ID } from '@/components/seo/json-ld';
import { buildMetadata, breadcrumbItems, absoluteUrl, featureImage } from '@/lib/seo';
import { guides, GUIDES_PATH, getGuideBySlug, type Guide } from '@/content/guides';
import { gamesCatalogue } from '@/content/games-data';
import {
  GUIDES_HUB_IMAGE,
  GUIDES_HUB_IMAGE_ALT,
  guidesHubIntro,
  guidesHubGroups,
  guidesHubGamesBlock,
  guidesHubFaqs,
} from '@/content/guides-hub';

const HUB_TITLE = 'Sweepstakes Game Guides | 99Sweepstakes';
const HUB_DESCRIPTION =
  'Sweepstakes game guides grouped by topic: getting started, fish table games, game platforms and logins, deposits and cashing out, plus every game page.';

// /guides is the crawlable hub for every guide: indexable and in the sitemap, so Google can
// reach each guide from an indexable page (a long-term noindex hub stops passing crawl signals).
export const metadata: Metadata = buildMetadata({
  path: GUIDES_PATH,
  title: HUB_TITLE,
  description: HUB_DESCRIPTION,
  image: featureImage('guides').og,
  imageAlt: GUIDES_HUB_IMAGE_ALT,
  imageWidth: 1200,
  imageHeight: 630,
});

function CollectionPageJsonLd() {
  const url = absoluteUrl(GUIDES_PATH);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': url,
    url,
    name: 'Sweepstakes Game Guides',
    description: HUB_DESCRIPTION,
    isPartOf: { '@id': WEBSITE_ID },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: `${SITE_ORIGIN}${GUIDES_HUB_IMAGE}`,
      width: 1200,
      height: 630,
    },
    mainEntity: {
      '@type': 'ItemList',
      name: 'Sweepstakes game guides',
      numberOfItems: guides.length,
      itemListElement: guides.map((g, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: g.title,
        url: absoluteUrl(`${GUIDES_PATH}/${g.slug}`),
      })),
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

function GuideCard({ guide }: { guide: Guide }) {
  return (
    <li className="royale-card rounded-2xl p-5">
      <Link href={`${GUIDES_PATH}/${guide.slug}`} className="block">
        <h3 className="font-['Outfit'] text-xl font-extrabold text-white">{guide.title}</h3>
        <p className="text-royale-muted mt-1 text-[15px]">{guide.summary}</p>
        <p className="text-royale-muted mt-2 inline-flex items-center gap-1 text-sm">
          <Clock className="h-4 w-4" aria-hidden /> {guide.readingMinutes} min read
        </p>
      </Link>
    </li>
  );
}

export default function GuidesIndexPage() {
  const grouped = new Set(guidesHubGroups.flatMap((g) => g.guides));
  // Safety net: any guide not assigned to a group still appears once, at the end.
  const ungrouped = guides.filter((g) => !grouped.has(g.slug));

  return (
    <div className="pb-24">
      <BreadcrumbJsonLd items={breadcrumbItems([{ name: 'Guides', path: GUIDES_PATH }])} />
      <CollectionPageJsonLd />
      <FaqPageJsonLd faqs={guidesHubFaqs} />
      <div className="mx-auto max-w-[860px] px-4 pt-4 sm:px-6">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Guides' }]} />
      </div>
      <div className="mx-auto max-w-[860px] px-4 pt-2 sm:px-6">
        <h1 className="font-['Outfit'] text-3xl leading-tight font-black tracking-tight text-white sm:text-5xl">
          Sweepstakes Game Guides
        </h1>
        <div className="text-royale-muted mt-3 space-y-3 text-[17px] leading-relaxed">
          {guidesHubIntro.map((p) => (
            <p key={p}>
              <GuideText text={p} />
            </p>
          ))}
        </div>

        <FeatureImage src={GUIDES_HUB_IMAGE} alt={GUIDES_HUB_IMAGE_ALT} priority className="mt-6" />

        {guidesHubGroups.map((group) => {
          const items = group.guides
            .map((slug) => getGuideBySlug(slug))
            .filter((g): g is Guide => Boolean(g));
          return (
            <section key={group.id} id={group.id} className="mt-12 scroll-mt-32">
              <h2 className="font-['Outfit'] text-2xl font-extrabold text-white sm:text-3xl">
                {group.heading}
              </h2>
              <div className="text-royale-muted mt-3 space-y-3 text-[16px] leading-relaxed">
                {group.context.map((p) => (
                  <p key={p}>
                    <GuideText text={p} />
                  </p>
                ))}
              </div>
              <ul className="mt-5 grid items-start gap-4">
                {items.map((g) => (
                  <GuideCard key={g.slug} guide={g} />
                ))}
              </ul>
            </section>
          );
        })}

        {ungrouped.length > 0 && (
          <section className="mt-12">
            <h2 className="font-['Outfit'] text-2xl font-extrabold text-white sm:text-3xl">
              More guides
            </h2>
            <ul className="mt-5 grid items-start gap-4">
              {ungrouped.map((g) => (
                <GuideCard key={g.slug} guide={g} />
              ))}
            </ul>
          </section>
        )}

        <section id={guidesHubGamesBlock.id} className="mt-12 scroll-mt-32">
          <h2 className="font-['Outfit'] text-2xl font-extrabold text-white sm:text-3xl">
            {guidesHubGamesBlock.heading}
          </h2>
          <div className="text-royale-muted mt-3 space-y-3 text-[16px] leading-relaxed">
            {guidesHubGamesBlock.paragraphs.map((p) => (
              <p key={p}>
                <GuideText text={p} />
              </p>
            ))}
          </div>
          <ul className="mt-5 grid grid-cols-2 items-start gap-3 sm:grid-cols-3">
            {gamesCatalogue.map((game) => (
              <li key={game.slug} className="royale-card rounded-2xl">
                <Link
                  href={`/games/${game.slug}`}
                  className="flex min-h-[44px] items-center px-4 py-3 font-['Outfit'] font-bold text-white hover:underline"
                >
                  {game.formerly ? `${game.title} (${game.formerly})` : game.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="faq" className="mt-12 scroll-mt-32">
          <h2 className="font-['Outfit'] text-2xl font-extrabold text-white sm:text-3xl">
            Guides FAQ
          </h2>
          <dl className="mt-5 grid items-start gap-3">
            {guidesHubFaqs.map((f) => (
              <div
                key={f.id}
                className="border-royale-border bg-royale-surface rounded-2xl border px-5 py-4"
              >
                <dt className="font-['Outfit'] font-bold text-white">{f.question}</dt>
                <dd className="text-royale-muted mt-2 text-[15px] leading-relaxed">{f.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
