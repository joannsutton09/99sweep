import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Pill } from '@/components/ui/pill';
import { GamesCatalogueView } from '@/components/game/games-catalogue-view';
import { seoSectionContent } from '@/content/site';
import { gamesCatalogue } from '@/content/games-data';

export const metadata: Metadata = {
  title: 'Explore All Games | 60+ Premium Sweepstakes Titles | 99sweepstakes',
  description:
    'Browse our extended roster of high-RNG community favorite sweepstakes games. 60+ titles including Juwa 2.0, Milky Ways, Orion Stars, and Game Vault.',
  openGraph: {
    title: 'Explore All Games | 99sweepstakes',
    description:
      '60+ premium sweepstakes titles — slots, table games, jackpots, and more. Play free with daily login bonuses.',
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
    <div className="min-h-screen bg-[var(--bg-base)] text-white flex flex-col justify-between selection:bg-[var(--primary)] selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar />

      <main className="flex-1 pb-24 pt-28">
        {/* Hero Section (Figma 34:1239 / 34:1240, 244h) */}
        <section className="relative pt-8 pb-10 sm:pt-12 sm:pb-12 text-center overflow-hidden">
          {/* Subtle Glow */}
          <div
            className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 w-[700px] h-[300px] opacity-15 blur-[120px] rounded-full bg-[var(--primary)]"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-[1140px] px-6">
            <div className="flex justify-center">
              <Pill tint="purple">
                Premium Catalogue
              </Pill>
            </div>

            <h1 className="mt-4 font-['Outfit'] text-4xl sm:text-5xl lg:text-[56px] font-black tracking-tight text-[var(--text-heading)]">
              Explore All Games
            </h1>

            <p className="mt-4 mx-auto max-w-[640px] font-['Inter'] text-base sm:text-lg text-[var(--text-body)]">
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
          <div className="glass-card rounded-[24px] p-8 sm:p-10 border border-[var(--border)]">
            <h2 className="font-['Outfit'] text-2xl sm:text-3xl font-extrabold text-[var(--text-heading)]">
              {seoSectionContent.title}
            </h2>
            <div className="mt-4 space-y-4 font-['Inter'] text-[15px] leading-relaxed text-[var(--text-body)]">
              {seoSectionContent.paragraphs.map((p: string, i: number) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
