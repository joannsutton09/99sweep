import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Pill } from '@/components/ui/pill';
import { GamesCatalogueView } from '@/components/game/games-catalogue-view';
import { seoSectionContent } from '@/content/site';
import { gamesCatalogue, GAME_COUNT } from '@/content/games-data';
import { RULES_PATH } from '@/content/rules';

export const metadata: Metadata = {
  title: 'All 13 Sweepstakes Games | 99sweepstakes',
  description:
    'Browse all 13 sweepstakes games on 99sweepstakes: Fire Kirin, Juwa, Juwa 2.0, Orion Stars, Milky Way, Game Vault, Ultra Panda, Vegas Sweeps, V-Blink and more.',
  alternates: {
    canonical: 'https://99sweepstakes.com/games',
  },
  openGraph: {
    title: 'All 13 Sweepstakes Games | 99sweepstakes',
    description:
      'Browse all 13 sweepstakes games on 99sweepstakes. The same simple house rules apply to every game.',
    url: 'https://99sweepstakes.com/games',
  },
};

export default function GamesCataloguePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: '99sweepstakes Game Catalogue',
    description: `All ${GAME_COUNT} sweepstakes games available on 99sweepstakes.`,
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
            <Pill tint="purple">Game Catalogue</Pill>
          </div>

          <h1 className="mt-4 font-['Outfit'] text-5xl font-black tracking-tight text-[var(--text-strong)] sm:text-6xl lg:text-[64px]">
            Explore All Games
          </h1>

          <p className="mx-auto mt-4 max-w-[640px] font-['Inter'] text-base text-[var(--text-body)] sm:text-lg">
            {GAME_COUNT} sweepstakes games, one simple set of house rules.{' '}
            <Link href={RULES_PATH} className="font-bold text-[var(--accent)] underline">
              Read the game rules
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Catalogue Controls & Grid Section (Figma 34:1245 & 34:1264) */}
      <section className="mx-auto max-w-[1140px] px-6">
        <GamesCatalogueView />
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
