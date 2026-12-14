import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo';
import { pageSeo } from '@/content/seo';
import { Pill } from '@/components/ui/pill';
import { GamesCatalogueView } from '@/components/game/games-catalogue-view';
import { seoSectionContent } from '@/content/site';
import { gamesCatalogue } from '@/content/games-data';
import { BreadcrumbJsonLd } from '@/components/seo/json-ld';
import { breadcrumbItems } from '@/lib/seo';

import { RULES_PATH } from '@/content/rules';
import { GuidesStrip } from '@/components/guides/guides-strip';

export const metadata: Metadata = buildMetadata({ ...pageSeo.games });

export default function GamesCataloguePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: '99Sweepstakes Game Catalogue',
    description: 'All sweepstakes games available on 99Sweepstakes.',
    itemListElement: gamesCatalogue.map((game, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: game.title,
      url: `https://99sweepstakes.com/games/${game.slug}`,
    })),
  };

  return (
    <div className="pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BreadcrumbJsonLd items={breadcrumbItems([pageSeo.games])} />

      {/* Hero Section (Figma 34:1239 / 34:1240, 244h) */}
      <section className="relative overflow-hidden pt-2 pb-6 text-center sm:pt-12 sm:pb-12">
        <div className="relative mx-auto max-w-[1140px] px-5 sm:px-6">
          <div className="flex justify-center">
            <Pill tint="purple">Game Catalogue</Pill>
          </div>

          <h1 className="mt-3 font-['Outfit'] text-[36px] leading-[1.08] font-black tracking-tight text-[var(--text-strong)] sm:mt-4 sm:text-6xl lg:text-[64px]">
            All Sweepstakes Games
          </h1>

          <p className="mx-auto mt-3 max-w-[640px] font-['Inter'] text-[15px] leading-relaxed text-[var(--text-body)] sm:mt-4 sm:text-lg">
            Browse all sweepstakes games on 99Sweepstakes, from Fire Kirin play online and the Juwa
            login to Milky Way casino, Orion Stars, Cash Machine 777 and the Game Vault login. Every
            game shares one simple set of{' '}
            <Link href={RULES_PATH} className="font-bold text-[var(--accent)] underline">
              sweepstakes game rules
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Catalogue Controls & Grid Section (Figma 34:1245 & 34:1264) */}
      <section className="mx-auto max-w-[1140px] px-4 sm:px-6">
        <h2 className="sr-only">Game catalogue</h2>
        <GamesCatalogueView />
      </section>

      <GuidesStrip
        heading="Guides before you pick a game"
        intro="Not sure which platform to choose? Our [player guides](/guides) explain how fish table games work and what a sweepstakes casino is, and cover single platforms such as Fire Kirin, Juwa, Game Vault and Ultra Thunder."
      />

      {/* SEO Text Block (Figma 85:1535 - Clean copy from 8.6) */}
      <section className="mx-auto mt-20 max-w-[1140px] px-6">
        <div className="glass-card rounded-[24px] border border-[var(--border)] p-8 sm:p-10">
          <h2 className="font-['Outfit'] text-2xl font-extrabold text-[var(--text-heading)] sm:text-3xl">
            {seoSectionContent.title}
          </h2>
          <div className="mt-4 space-y-4 font-['Inter'] text-[15px] leading-relaxed text-[var(--text-body)]">
            {seoSectionContent.paragraphs.map((p: string, i: number) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
