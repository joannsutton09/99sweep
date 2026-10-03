import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Pill } from '@/components/ui/pill';
import { GamesCatalogueView } from '@/components/game/games-catalogue-view';
import { seoSectionContent } from '@/content/site';
import { gamesCatalogue } from '@/content/games-data';

export const metadata: Metadata = {
  title: 'Explore All Games | 60+ Premium Sweepstakes Titles | 99sweepstakes',
  description:
    'Browse our extended roster of high-RNG community favorite sweepstakes games. 60+ titles including Juwa 2.0, Milky Ways, Orion Stars, and Game Vault.',
  alternates: {
    canonical: 'https://99sweepstakes.com/games',
  },
  openGraph: {
    title: 'Explore All Games | 99sweepstakes',
    description:
      '60+ premium sweepstakes titles — slots, table games, jackpots, and more. Play free with daily login bonuses.',
    url: 'https://99sweepstakes.com/games',
  },
};

export default function GamesCataloguePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: '99sweepstakes Game Catalogue',
    description: '60+ premium sweepstakes games including slots, table games, and jackpots.',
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

      {/* Hero Section (Figma 34:1239 / 34:1240, 244h) */}
      <section className="relative overflow-hidden pt-8 pb-10 text-center sm:pt-12 sm:pb-12">
        {/* Subtle Glow */}
        <div
          className="pointer-events-none absolute top-0 left-1/2 h-[400px] w-[860px] -translate-x-1/2 rounded-full bg-[var(--primary)] opacity-35 blur-[120px]"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-[1140px] px-6">
          <div className="flex justify-center">
            <Pill tint="purple">Premium Catalogue</Pill>
          </div>

          <h1 className="mt-4 font-['Outfit'] text-5xl font-black tracking-tight text-[var(--text-strong)] sm:text-6xl lg:text-[64px]">
            Explore All Games
          </h1>

          <p className="mx-auto mt-4 max-w-[640px] font-['Inter'] text-base text-[var(--text-body)] sm:text-lg">
            60+ premium sweepstakes titles — slots, table games, jackpots, and more.
          </p>
        </div>
      </section>

      {/* Catalogue Controls & Grid Section (Figma 34:1245 & 34:1264) */}
      <section className="mx-auto max-w-[1140px] px-6">
        <Suspense
          fallback={
            <div className="flex h-64 items-center justify-center font-['Inter'] text-sm text-[var(--text-muted)]">
              Loading game catalogue...
            </div>
          }
        >
          <GamesCatalogueView />
        </Suspense>
      </section>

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
