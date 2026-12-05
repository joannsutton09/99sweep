import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronDown, Play } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { GameLogo } from '@/components/game/game-art';
import { LeadRow } from '@/components/home/royale/chat-hero';
import { RulesSummary } from '@/components/rules/rules-summary';
import { BreadcrumbJsonLd, FaqPageJsonLd } from '@/components/seo/json-ld';
import { getGameBySlug, getOtherGames, getAllGameSlugs } from '@/lib/games';
import { buildMetadata, breadcrumbItems } from '@/lib/seo';
import { gameFaqs, gameHowToSteps } from '@/content/game-page';
import { gameExtras } from '@/content/game-extras';
import { getGuideBySlug, guidesForGame } from '@/content/guides';
import { blogPostsForGame } from '@/content/blog';
import { GuideText } from '@/components/guides/guide-text';
import {
  getUapiPlayerUrl,
  isUapiConfigured,
  listUapiGames,
  SLUG_TO_UAPI_CODE,
  UAPI_CODE_TO_SLUG,
} from '@/lib/uapi';
import type { GameDetailItem } from '@/content/games-data';

const SITE = 'https://99sweepstakes.com';

interface GameDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = true;
export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  return getAllGameSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: GameDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const game = getGameBySlug(slug);
  if (!game) return { title: 'Game Not Found | 99Sweepstakes' };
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
  let game = getGameBySlug(slug);
  let livePlayerUrl: string | null = null;

  if (isUapiConfigured()) {
    try {
      const list = await listUapiGames();
      const matched = (list.data ?? []).find((ug) => {
        const mappedSlug = UAPI_CODE_TO_SLUG[ug.code] ?? ug.code.toLowerCase().replace(/_/g, '-');
        return mappedSlug === slug || ug.code.toLowerCase() === slug.toLowerCase();
      });

      if (matched) {
        livePlayerUrl = matched.player_game_url || null;
        if (!game) {
          game = {
            slug,
            title: matched.name,
            description: matched.category || `${matched.name} sweepstakes game`,
            logo: matched.logo_url || `/games/tiles/${slug}.webp`,
            logoAlt: `${matched.name} sweepstakes game logo`,
            tileBg: '#f7f7f7',
            leadId: slug,
            primaryKeyword: matched.name.toLowerCase(),
            secondaryKeywords: [],
            seoTitle: `${matched.name} – Play Online | 99Sweepstakes`,
            metaDescription: `Play ${matched.name} online at 99Sweepstakes.`,
            h1: matched.name,
            intro: `Play ${matched.name} on 99Sweepstakes with instant setup and simple house rules.`,
            aboutHeading: `About ${matched.name}`,
            aboutParagraphs: [
              `${matched.name} is available on 99Sweepstakes (${matched.category || 'Sweepstakes'}).`,
            ],
          } satisfies GameDetailItem;
        } else if (matched.logo_url) {
          game = { ...game, title: matched.name, logo: matched.logo_url };
        }
      }

      const uapiCode = matched?.code ?? SLUG_TO_UAPI_CODE[slug];
      if (uapiCode) {
        const urlRes = await getUapiPlayerUrl(uapiCode);
        if (urlRes.player_game_url) livePlayerUrl = urlRes.player_game_url;
      }
    } catch {
      // Keep resolved state if UApi request fails
    }
  }

  if (!game) notFound();

  const otherGames = getOtherGames(game, 4);
  const extras = gameExtras[game.slug];
  const faqs = extras?.faqs ?? gameFaqs(game.title);
  const steps = extras?.steps ?? gameHowToSteps(game.title);
  const guideSlugs = [
    ...new Set([...(extras?.guides ?? []), ...guidesForGame(game.slug).map((g) => g.slug)]),
  ];
  const gameGuides = guideSlugs
    .map((s) => getGuideBySlug(s))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));
  const gamePosts = blogPostsForGame(game.slug);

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
            image: `${SITE}${game.logo}`,
            description: game.metaDescription,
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

      {/* Hero: big official logo, H1, intro, Play Now + WhatsApp lead */}
      <section className="mx-auto max-w-[1140px] px-4 pt-4 sm:px-6">
        <div className="royale-panel flex flex-col items-center gap-6 rounded-3xl p-5 text-center sm:p-10 lg:flex-row lg:gap-12 lg:text-left">
          <GameLogo
            src={game.logo}
            alt={game.logoAlt}
            bg={game.tileBg}
            priority
            sizes="(max-width: 1024px) 70vw, 360px"
            className="royale-tile w-full max-w-[200px] shrink-0 rounded-3xl sm:max-w-[340px]"
          />
          <div className="flex w-full min-w-0 flex-col items-center lg:items-start">
            <h1 className="font-['Outfit'] text-3xl leading-tight font-black tracking-tight text-white sm:text-5xl">
              {game.h1}
            </h1>
            <p className="text-royale-muted mt-3 text-[16px] leading-relaxed sm:text-lg">
              {extras?.intro ?? game.intro}
            </p>
            <a
              href={livePlayerUrl ?? '#get-started'}
              target={livePlayerUrl ? '_blank' : undefined}
              rel={livePlayerUrl ? 'noopener noreferrer' : undefined}
              className="royale-btn-gold mt-6 w-full max-w-[340px] justify-center py-3.5 text-lg"
            >
              <Play className="h-5 w-5 fill-current" aria-hidden /> Play Now
            </a>
            <div id="get-started" className="mt-4 w-full max-w-[340px] scroll-mt-32">
              <p className="mb-2 text-sm font-semibold text-white">
                Leave your WhatsApp number and we&apos;ll set up {game.title} for you.
              </p>
              <LeadRow game={{ id: game.leadId, name: game.title }} location="Game Page" />
            </div>
          </div>
        </div>
      </section>

      {/* How to play */}
      <section className="mx-auto mt-12 max-w-[1140px] px-4 sm:px-6">
        <h2 className="royale-section-title text-center text-2xl sm:text-3xl">
          How to play {game.title}
        </h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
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
      <section className="mx-auto mt-12 grid max-w-[1140px] gap-6 px-4 sm:px-6 lg:grid-cols-2">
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
          <ul className="mt-6 grid gap-3 sm:grid-cols-3">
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
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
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
                className="royale-btn-gold mt-3 justify-center py-2 text-sm"
                aria-label={`Play ${g.title}`}
              >
                <Play className="h-4 w-4 fill-current" aria-hidden /> Play Now
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
