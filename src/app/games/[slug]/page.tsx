import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Pill } from '@/components/ui/pill';
import { GlassCard } from '@/components/ui/glass-card';
import { GameCard } from '@/components/game/game-card';
import { GameLogo } from '@/components/game/game-art';
import { GameDetailActions } from '@/components/game/game-detail-actions';
import { RulesSummary } from '@/components/rules/rules-summary';
import Link from 'next/link';
import { getGameBySlug, getOtherGames, getAllGameSlugs } from '@/lib/games';
import { buildMetadata } from '@/lib/seo';

const SITE = 'https://99sweepstakes.com';

interface GameDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllGameSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: GameDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const game = getGameBySlug(slug);
  if (!game) return { title: 'Game Not Found | 99sweepstakes' };

  return buildMetadata({
    path: `/games/${game.slug}`,
    title: game.seoTitle,
    description: game.metaDescription,
    image: `${SITE}${game.logo}`,
    imageAlt: game.logoAlt,
  });
}

export default async function GameDetailPage({ params }: GameDetailPageProps) {
  const { slug } = await params;
  const game = getGameBySlug(slug);
  if (!game) notFound();

  const otherGames = getOtherGames(game, 4);

  const breadcrumbsSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'All Games', item: `${SITE}/games` },
      { '@type': 'ListItem', position: 3, name: game.title, item: `${SITE}/games/${game.slug}` },
    ],
  };

  return (
    <div className="pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsSchema) }}
      />

      <div className="mx-auto max-w-[1140px] px-6 pt-4">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'All Games', href: '/games' },
            { label: game.title },
          ]}
        />
      </div>

      <section className="mx-auto max-w-[1140px] px-6 pt-4">
        <GlassCard
          radius={32}
          borderStrong
          className="flex flex-col items-center gap-8 p-6 sm:p-12 lg:flex-row lg:gap-12 lg:p-14"
        >
          <GameLogo
            src={game.logo}
            alt={game.logoAlt}
            priority
            sizes="(max-width: 1024px) 80vw, 360px"
            className="w-full max-w-[360px] shrink-0 rounded-[24px] border-2 border-[var(--border-strong)] shadow-[0_0_50px_rgba(124,61,255,0.35)]"
          />
          <div className="flex w-full flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2.5">
              <Pill tint="purple">Sweepstakes Game</Pill>
            </div>
            <h1 className="mt-4 font-['Outfit'] text-3xl leading-tight font-black tracking-tight text-[var(--text-strong)] sm:text-4xl lg:text-[48px]">
              {game.h1}
            </h1>
            <p className="mt-4 font-['Inter'] text-[17px] leading-relaxed text-[var(--text-body)] sm:text-[18px]">
              {game.intro}
            </p>
            <div className="mt-8">
              <GameDetailActions game={game} />
            </div>
          </div>
        </GlassCard>
      </section>

      <section className="mx-auto mt-12 max-w-[1140px] px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="flex flex-col gap-10 lg:col-span-8">
            <div className="glass-card-strong rounded-[24px] p-8 sm:p-10">
              <h2 className="font-['Outfit'] text-2xl font-black text-white sm:text-[30px]">
                {game.aboutHeading}
              </h2>
              <div className="mt-6 space-y-5 font-['Inter'] text-[17px] leading-[28px] text-[var(--text-body)]">
                {game.aboutParagraphs.map((para) => (
                  <p key={para}>{para}</p>
                ))}
                <p>
                  Compare it with{' '}
                  <Link href="/games" className="font-bold text-[var(--accent)] underline">
                    all sweepstakes games
                  </Link>{' '}
                  or read the{' '}
                  <Link href="/rules" className="font-bold text-[var(--accent)] underline">
                    sweepstakes game rules
                  </Link>{' '}
                  that apply to {game.title}.
                </p>
              </div>
            </div>
            <RulesSummary heading={`${game.title} Bonus & Cash-Out Rules`} />
          </div>

          <div className="lg:col-span-4">
            <div className="sticky top-28">
              <div className="glass-card-strong rounded-[24px] p-6 sm:p-7">
                <h2 className="mb-5 font-['Outfit'] text-[22px] font-extrabold text-white">
                  More Sweepstakes Games
                </h2>
                <div className="flex flex-col gap-3.5">
                  {otherGames.map((g) => (
                    <GameCard key={g.slug} game={g} variant="similar" />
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
