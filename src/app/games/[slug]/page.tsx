import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Pill } from '@/components/ui/pill';
import { Badge, BadgeType } from '@/components/ui/badge';
import { StarRating } from '@/components/ui/star-rating';
import { GlassCard } from '@/components/ui/glass-card';
import { FeatureBullet } from '@/components/ui/feature-bullet';
import { SpecTable } from '@/components/ui/spec-table';
import { GameCard } from '@/components/game/game-card';
import { GameArt } from '@/components/game/game-art';
import { gameInitials } from '@/lib/game-art';
import { GameDetailActions } from '@/components/game/game-detail-actions';
import { getGameBySlug, getSimilarGames, getAllGameSlugs } from '@/lib/games';

interface GameDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = getAllGameSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: GameDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const game = getGameBySlug(slug);

  if (!game) {
    return {
      title: 'Game Not Found | 99sweepstakes',
    };
  }

  return {
    title: `${game.title} – Free Sweepstakes ${game.genre || 'Game'} | 99sweepstakes`,
    description: game.description,
    alternates: {
      canonical: `https://99sweepstakes.com/games/${game.slug}`,
    },
    openGraph: {
      title: `${game.title} | 99sweepstakes`,
      description: game.description,
      type: 'website',
      url: `https://99sweepstakes.com/games/${game.slug}`,
    },
  };
}

export default async function GameDetailPage({ params }: GameDetailPageProps) {
  const { slug } = await params;
  const game = getGameBySlug(slug);

  if (!game) {
    notFound();
  }

  const similarGames = getSimilarGames(game, 4);

  const breadcrumbsSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://99sweepstakes.com',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'All Games',
        item: 'https://99sweepstakes.com/games',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: game.title,
        item: `https://99sweepstakes.com/games/${game.slug}`,
      },
    ],
  };

  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: game.title,
    applicationCategory: 'GameApplication',
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0.00',
      priceCurrency: 'USD',
    },
  };

  return (
    <div className="pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />

      {/* Breadcrumb Section (Figma 89:8, 56h) */}
      <div className="mx-auto max-w-[1140px] px-6 pt-4">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'All Games', href: '/games' },
            { label: game.title },
          ]}
        />
      </div>

      {/* Hero Card (Figma 34:1662, r32, padding 60, gap 48) */}
      <section className="mx-auto max-w-[1140px] px-6 pt-4">
        <GlassCard
          radius={32}
          borderStrong
          className="flex flex-col items-center gap-8 p-8 sm:p-12 lg:flex-row lg:gap-12 lg:p-14"
        >
          {/* Artwork 480x360 r24 */}
          <div className="relative h-[260px] w-full shrink-0 overflow-hidden rounded-[24px] border-2 border-[var(--border-strong)] shadow-[0_0_50px_rgba(124,61,255,0.35)] sm:h-[340px] lg:h-[360px] lg:w-[480px]">
            <GameArt title={game.title} tone="hero" className="h-full w-full">
              <div className="p-6 text-center">
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl border border-white/40 bg-white/15 font-['Outfit'] text-4xl font-black text-white shadow-[0_0_40px_rgba(255,197,46,0.45)] backdrop-blur-sm">
                  <span className="game-art-text">{gameInitials(game.title)}</span>
                </div>
                <h3 className="game-art-text mt-5 font-['Outfit'] text-4xl font-black tracking-tight sm:text-5xl">
                  {game.title}
                </h3>
              </div>
            </GameArt>
            {/* Optional corner badge */}
            {game.badge && (
              <div className="absolute top-4 left-4">
                <Badge type={game.badge.toLowerCase() as BadgeType} />
              </div>
            )}
          </div>

          {/* Content Column */}
          <div className="flex w-full flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2.5">
              <Pill tint="purple">{game.genre || 'SLOTS'}</Pill>
              <Pill tint="amber">FEATURED RELEASE</Pill>
            </div>

            <h1 className="mt-4 font-['Outfit'] text-3xl leading-tight font-black tracking-tight text-[var(--text-strong)] sm:text-4xl lg:text-[48px]">
              {game.title}
            </h1>

            <div className="mt-3 flex items-center gap-4">
              <StarRating rating={game.rating || 4.8} size={15} />
              <span className="font-['Inter'] text-[15px] font-bold text-[var(--accent)]">
                RTP: {game.detailRtp || game.rtp}
              </span>
              {/* Note: In Juwa 2.0, catalogue says 98.4% while detail says 96.5% */}
            </div>

            <p className="mt-4 font-['Inter'] text-[17px] leading-relaxed text-[var(--text-body)] sm:text-[18px]">
              {game.description}
            </p>

            <div className="mt-8">
              <GameDetailActions game={game} />
            </div>
          </div>
        </GlassCard>
      </section>

      {/* Two-Column Detail Body (Figma 34:1695, left 740 / right 360, gap 40) */}
      <section className="mx-auto mt-12 max-w-[1140px] px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Column (740w approx 8 cols) */}
          <div className="flex flex-col gap-10 lg:col-span-8">
            {/* About This Game */}
            <div className="glass-card-strong rounded-[24px] p-8 sm:p-10">
              <h2 className="font-['Outfit'] text-2xl font-black text-white sm:text-[30px]">
                About This Game
              </h2>
              <div className="mt-6 space-y-5 font-['Inter'] text-[17px] leading-[28px] text-[var(--text-body)]">
                {game.aboutParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>

            {/* Game Features */}
            {game.features && game.features.length > 0 && (
              <div className="glass-card-strong rounded-[24px] p-8 sm:p-10">
                <h2 className="mb-6 font-['Outfit'] text-2xl font-black text-white sm:text-[28px]">
                  Game Features
                </h2>
                <div className="space-y-6">
                  {game.features.map((feat, idx) => (
                    <FeatureBullet key={idx} title={feat.title} description={feat.body} />
                  ))}
                </div>
              </div>
            )}

            {/* Technical Specifications */}
            {game.specs && game.specs.length > 0 && (
              <div>
                <SpecTable specs={game.specs} title="Technical Specifications" />
              </div>
            )}
          </div>

          {/* Right Column / Similar Games Sidebar (360w approx 4 cols) */}
          <div className="lg:col-span-4">
            <div className="sticky top-28">
              <div className="glass-card-strong rounded-[24px] p-6 shadow-[0_12px_40px_rgba(4,5,14,0.5),0_0_36px_rgba(124,61,255,0.18)] sm:p-7">
                <h3 className="mb-5 font-['Outfit'] text-[22px] font-extrabold text-white">
                  Similar Games
                </h3>
                <div className="flex flex-col gap-3.5">
                  {similarGames.map((simGame) => (
                    <GameCard key={simGame.slug} game={simGame} variant="similar" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
