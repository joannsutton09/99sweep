import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronDown, Play, UserCheck, Headphones, Wallet, Gift } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { GameLogo } from '@/components/game/game-art';
import { RulesSummary } from '@/components/rules/rules-summary';
import { BreadcrumbJsonLd, FaqPageJsonLd } from '@/components/seo/json-ld';
import { getGameBySlug, getOtherGames, getAllGameSlugs } from '@/lib/games';
import { buildMetadata, breadcrumbItems } from '@/lib/seo';
import { gameFaqs, gameHowToSteps, templateGameGuides } from '@/content/game-page';
import { gameExtras } from '@/content/game-extras';
import { getGuideBySlug, guidesForGame } from '@/content/guides';
import { blogPostsForGame } from '@/content/blog';
import { GuideText } from '@/components/guides/guide-text';
import { GamePlayNow } from '@/components/game/game-play-now';
import { GameAccountPanel } from '@/components/game/game-account-panel';
import { StickyCtaBar } from '@/components/layout/sticky-cta-bar';
import { FeatureImage } from '@/components/ui/feature-image';

// Decision facts shown next to the CTA. Only true, site-wide facts (see src/content/rules.ts and
// the game-page copy): no invented numbers, ratings or player counts.
const heroFacts = [
  { icon: UserCheck, label: 'Our team sets up your login' },
  { icon: Gift, label: '100% first deposit bonus' },
  { icon: Wallet, label: 'Minimum deposit $10' },
  { icon: Headphones, label: '24/7 support' },
];

const SITE = 'https://99sweepstakes.com';

const dateLabel = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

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
  if (!game) return { title: 'Game Not Found | 99Sweepstakes' };
  const extras = gameExtras[game.slug];
  return buildMetadata({
    path: `/games/${game.slug}`,
    title: game.seoTitle,
    description: game.metaDescription,
    ...(extras?.ogImage
      ? {
          image: `${SITE}${extras.ogImage}`,
          imageAlt: extras.ogImageAlt ?? game.logoAlt,
          imageWidth: 1200,
          imageHeight: 630,
        }
      : { image: `${SITE}${game.logo}`, imageAlt: game.logoAlt }),
  });
}

export default async function GameDetailPage({ params }: GameDetailPageProps) {
  const { slug } = await params;
  const game = getGameBySlug(slug);
  if (!game) notFound();

  const otherGames = getOtherGames(game, 4);
  const extras = gameExtras[game.slug];
  const faqs = extras?.faqs ?? gameFaqs(game.title);
  const steps = extras?.steps ?? gameHowToSteps(game.title);
  const guideSlugs = [
    ...new Set([
      ...(extras?.guides ?? templateGameGuides[game.slug] ?? []),
      ...guidesForGame(game.slug).map((g) => g.slug),
    ]),
  ];
  const gameGuides = guideSlugs
    .map((s) => getGuideBySlug(s))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));
  const gamePosts = blogPostsForGame(game.slug);
  // Renamed game with its own name-change guide: link it from the about card body.
  const renameGuide = game.formerly
    ? guidesForGame(game.slug).find((g) => g.onlyGame === game.slug)
    : undefined;

  return (
    <div className="pb-24">
      <BreadcrumbJsonLd
        items={breadcrumbItems([
          { name: 'All Games', path: '/games' },
          { name: game.title, path: `/games/${game.slug}` },
        ])}
      />
      <FaqPageJsonLd faqs={faqs} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'VideoGame',
            name: game.title,
            ...(game.formerly ? { alternateName: [game.formerly] } : {}),
            url: `${SITE}/games/${game.slug}`,
            image: extras?.heroImage ? `${SITE}${extras.heroImage}` : `${SITE}${game.logo}`,
            description: game.metaDescription,
            ...(extras?.dateModified ? { dateModified: extras.dateModified } : {}),
          }),
        }}
      />

      <div className="mx-auto max-w-[1140px] px-4 pt-4 sm:px-6">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'All Games', href: '/games' },
            { label: game.title },
          ]}
        />
      </div>

      {/* Hero: official logo, H1, decision facts, Play Now + WhatsApp lead, then the intro.
          Phone-first: the CTA and form sit in the first screen; the intro text stays in the hero. */}
      <section className="mx-auto max-w-[1140px] px-4 pt-1 sm:px-6 sm:pt-4">
        <div className="royale-panel flex flex-col items-center gap-4 rounded-3xl p-5 text-center sm:gap-6 sm:p-10 lg:flex-row lg:items-start lg:gap-12 lg:text-left">
          <GameLogo
            src={game.logo}
            alt={game.logoAlt}
            bg={game.tileBg}
            priority
            sizes="(max-width: 640px) 112px, (max-width: 1024px) 240px, 340px"
            className="royale-tile w-full max-w-[112px] shrink-0 rounded-3xl sm:max-w-[240px] lg:max-w-[340px]"
          />
          <div className="flex w-full min-w-0 flex-col items-center lg:items-start">
            <h1 className="font-['Outfit'] text-3xl leading-tight font-black tracking-tight text-white sm:text-5xl">
              {game.h1}
            </h1>
            <ul
              aria-label={`Why get ${game.title} through 99Sweepstakes`}
              className="mt-3 grid w-full max-w-[460px] grid-cols-2 gap-x-3 gap-y-1.5 text-left text-[13px] font-semibold text-white sm:text-sm"
            >
              {heroFacts.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-1.5">
                  <Icon className="text-royale-gold h-4 w-4 shrink-0" aria-hidden />
                  {label}
                </li>
              ))}
            </ul>
            <div id="hero-cta" className="mt-4 flex w-full max-w-[380px] flex-col items-stretch">
              <GameAccountPanel gameSlug={game.slug} gameTitle={game.title} />
              <GamePlayNow gameName={game.title} targetId="hero-cta" />
            </div>
            <p className="text-royale-muted mt-5 text-[16px] leading-relaxed sm:text-lg">
              {extras?.intro ?? game.intro}
            </p>
            {extras?.dateModified && (
              <p className="text-royale-muted mt-2 text-sm">
                Updated <time dateTime={extras.dateModified}>{dateLabel(extras.dateModified)}</time>
              </p>
            )}
          </div>
        </div>
      </section>
      {/* Optional feature image (only game pages that set heroImage in game-extras.ts). */}
      {extras?.heroImage && (
        <div className="mx-auto mt-8 max-w-[900px] px-4 sm:px-6">
          <FeatureImage
            src={extras.heroImage}
            alt={extras.heroImageAlt ?? game.logoAlt}
            sizes="(max-width: 900px) calc(100vw - 32px), 868px"
          />
        </div>
      )}

      <StickyCtaBar
        primaryHref="#hero-cta"
        primaryLabel={`Play ${game.title}`.length > 18 ? 'Play Now' : `Play ${game.title}`}
        watchId="hero-cta"
        location={`Game Page: ${game.title}`}
      />

      {/* How to play */}
      <section className="mx-auto mt-12 max-w-[1140px] px-4 sm:px-6">
        <h2 className="royale-section-title text-center text-2xl sm:text-3xl">
          How to play {game.title}
        </h2>
        <ol className="mt-6 grid items-start gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="royale-card rounded-2xl p-5">
              <span className="royale-text-gradient font-['Outfit'] text-4xl font-black">
                {i + 1}
              </span>
              <h3 className="mt-1 font-['Outfit'] text-lg font-extrabold text-white">{s.title}</h3>
              <p className="text-royale-muted mt-1 text-sm">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* About + rules */}
      <section className="mx-auto mt-12 grid max-w-[1140px] items-start gap-6 px-4 sm:px-6 lg:grid-cols-2">
        <div className="royale-card rounded-3xl p-6 sm:p-8">
          <h2 className="royale-section-title text-2xl">{game.aboutHeading}</h2>
          <div className="text-royale-muted mt-4 space-y-4 text-[16px] leading-relaxed">
            {extras?.sections ? (
              <>
                {extras.sections.map((sec) => (
                  <div key={sec.heading} className="space-y-3">
                    <h3 className="font-['Outfit'] text-lg font-extrabold text-white">
                      {sec.heading}
                    </h3>
                    {sec.paragraphs.map((para) => (
                      <p key={para}>
                        <GuideText text={para} />
                      </p>
                    ))}
                  </div>
                ))}
              </>
            ) : (
              <>
                {game.aboutParagraphs.map((para) => (
                  <p key={para}>{para}</p>
                ))}
                <p>
                  Compare it with{' '}
                  <Link href="/games" className="text-royale-gold font-bold underline">
                    all sweepstakes games
                  </Link>{' '}
                  or read the{' '}
                  <Link href="/rules" className="text-royale-gold font-bold underline">
                    sweepstakes game rules
                  </Link>{' '}
                  that apply to {game.title}.
                </p>
                {renameGuide && (
                  <p>
                    Know it as {game.formerly}? Our guide{' '}
                    <Link
                      href={`/guides/${renameGuide.slug}`}
                      className="text-royale-gold font-bold underline"
                    >
                      {renameGuide.title}
                    </Link>{' '}
                    explains what the name change means and what stayed the same.
                  </p>
                )}
              </>
            )}
          </div>
        </div>
        <RulesSummary heading={`${game.title} Bonus & Cash-Out Rules`} />
      </section>

      {/* FAQ */}
      <section className="mx-auto mt-12 max-w-[860px] px-4 sm:px-6">
        <h2 className="royale-section-title text-center text-2xl sm:text-3xl">{game.title} FAQ</h2>
        <div className="royale-faq mt-6 flex flex-col gap-3">
          {faqs.map((f) => (
            <details
              key={f.id}
              className="group border-royale-border bg-royale-surface rounded-2xl border px-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-['Outfit'] font-bold text-white">
                {f.question}
                <ChevronDown
                  className="text-royale-gold h-5 w-5 shrink-0 transition-transform group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <p className="text-royale-muted pb-4 text-[15px] leading-relaxed">{f.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {gameGuides.length > 0 && (
        <section className="mx-auto mt-12 max-w-[860px] px-4 sm:px-6">
          <h2 className="royale-section-title text-center text-2xl sm:text-3xl">
            Guides for {game.title} players
          </h2>
          <ul
            className={`mt-6 grid items-start gap-3 ${gameGuides.length === 1 ? 'mx-auto max-w-[420px]' : gameGuides.length === 2 || gameGuides.length === 4 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}
          >
            {gameGuides.map((g) => (
              <li key={g.slug} className="royale-card rounded-2xl p-4">
                <Link href={`/guides/${g.slug}`} className="block">
                  <span className="font-['Outfit'] text-base font-extrabold text-white">
                    {g.title}
                  </span>
                  <span className="text-royale-muted mt-1 block text-sm">{g.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {gamePosts.length > 0 && (
        <section className="mx-auto mt-12 max-w-[860px] px-4 sm:px-6">
          <h2 className="royale-section-title text-center text-2xl sm:text-3xl">From the blog</h2>
          <ul className="mt-6 grid items-start gap-3 sm:grid-cols-2">
            {gamePosts.map((p) => (
              <li key={p.slug} className="royale-card rounded-2xl p-4">
                <Link href={`/blog/${p.slug}`} className="block">
                  <span className="font-['Outfit'] text-base font-extrabold text-white">
                    {p.title}
                  </span>
                  <span className="text-royale-muted mt-1 block text-sm">{p.excerpt}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Related games */}
      <section className="mx-auto mt-12 max-w-[1140px] px-4 sm:px-6">
        <h2 className="royale-section-title text-center text-2xl sm:text-3xl">
          More sweepstakes games
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
          {otherGames.map((g) => (
            <li key={g.slug} className="royale-card flex flex-col rounded-2xl p-3">
              <Link href={`/games/${g.slug}`} className="block">
                <GameLogo
                  src={g.logo}
                  alt={g.logoAlt}
                  bg={g.tileBg}
                  sizes="(max-width:768px) 45vw, 240px"
                  className="royale-tile w-full rounded-xl"
                />
                <h3 className="mt-3 font-['Outfit'] text-base font-extrabold text-white">
                  {g.title}
                </h3>
              </Link>
              <Link
                href={`/games/${g.slug}`}
                data-track-cta="Play Now"
                data-track-location={`More games: ${g.title}`}
                className="royale-btn-gold mt-3 min-h-[44px] justify-center py-2 text-sm"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden /> Play Now
                <span className="sr-only"> {g.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
