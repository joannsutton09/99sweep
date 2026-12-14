import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronDown, Clock } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { FeatureImage } from '@/components/ui/feature-image';
import { GameLogo } from '@/components/game/game-art';
import { GuideText } from '@/components/guides/guide-text';
import { ArticleJsonLd, BreadcrumbJsonLd, FaqPageJsonLd } from '@/components/seo/json-ld';
import { buildMetadata, breadcrumbItems, absoluteUrl } from '@/lib/seo';
import { getGameBySlug } from '@/lib/games';
import { getBlogPostBySlug } from '@/content/blog';
import { getGuideBySlug, guides, GUIDES_PATH } from '@/content/guides';
import { author, AUTHOR_PATH } from '@/content/authors';
import { AuthorAvatar, AuthorBox } from '@/components/author/author-box';

interface GuidePageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: GuidePageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return { title: 'Guide Not Found | 99Sweepstakes' };
  return buildMetadata({
    path: `${GUIDES_PATH}/${guide.slug}`,
    title: guide.seoTitle,
    description: guide.metaDescription,
    image: guide.ogImage,
    imageAlt: guide.imageAlt,
    imageWidth: 1200,
    imageHeight: 630,
    type: 'article',
    publishedTime: guide.datePublished,
    modifiedTime: guide.dateModified,
    authors: [author.name],
  });
}

const dateLabel = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

export default async function GuidePage({ params }: GuidePageProps) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const url = absoluteUrl(`${GUIDES_PATH}/${guide.slug}`);
  const relatedGuides = guide.relatedGuides
    .map((s) => getGuideBySlug(s))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));
  const relatedPosts = guide.relatedPosts
    .map((s) => getBlogPostBySlug(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const relatedGames = guide.relatedGames
    .map((s) => getGameBySlug(s))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));

  return (
    <div className="pb-24">
      <BreadcrumbJsonLd
        items={breadcrumbItems([
          { name: 'Guides', path: GUIDES_PATH },
          { name: guide.title, path: `${GUIDES_PATH}/${guide.slug}` },
        ])}
      />
      <ArticleJsonLd
        headline={guide.title}
        description={guide.metaDescription}
        datePublished={guide.datePublished}
        dateModified={guide.dateModified}
        image={guide.ogImage}
        authorName={author.name}
        url={url}
      />
      <FaqPageJsonLd faqs={guide.faqs} />

      <div className="mx-auto max-w-[860px] px-4 pt-4 sm:px-6">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Guides', href: GUIDES_PATH },
            { label: guide.title },
          ]}
        />
      </div>

      <article className="mx-auto mt-2 max-w-[860px] px-4 sm:px-6">
        <header>
          <h1 className="font-['Outfit'] text-3xl leading-tight font-black tracking-tight text-white sm:text-5xl">
            {guide.title}
          </h1>
          <p className="text-royale-muted mt-3 text-[17px] leading-relaxed">{guide.summary}</p>
          <p className="text-royale-muted mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="inline-flex items-center gap-2">
              <AuthorAvatar size={28} lazy={false} />
              <span>
                By{' '}
                <Link
                  href={AUTHOR_PATH}
                  rel="author"
                  className="font-semibold text-white hover:underline"
                >
                  {author.name}
                </Link>
              </span>
            </span>
            <span>
              Published <time dateTime={guide.datePublished}>{dateLabel(guide.datePublished)}</time>
              {guide.dateModified !== guide.datePublished && (
                <>
                  {' · '}Updated{' '}
                  <time dateTime={guide.dateModified}>{dateLabel(guide.dateModified)}</time>
                </>
              )}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-4 w-4" aria-hidden /> {guide.readingMinutes} min read
            </span>
          </p>
        </header>

        <FeatureImage
          src={guide.image}
          alt={guide.imageAlt}
          priority
          sizes="(max-width: 860px) calc(100vw - 32px), 812px"
          className="mt-6"
        />

        <nav
          aria-label="In this guide"
          className="royale-card mt-6 rounded-2xl p-4 text-[15px] sm:p-5"
        >
          <p className="font-['Outfit'] font-bold text-white">In this guide</p>
          <ol className="text-royale-muted mt-2 list-decimal pl-5">
            {guide.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="inline-flex min-h-[44px] min-w-[44px] items-center hover:text-white">
                  {s.heading}
                </a>
              </li>
            ))}
            <li>
              <a href="#faq" className="inline-flex min-h-[44px] min-w-[44px] items-center hover:text-white">
                FAQ
              </a>
            </li>
          </ol>
        </nav>

        {guide.sections.map((s) => (
          <section key={s.id} id={s.id} className="mt-10 scroll-mt-32">
            <h2 className="font-['Outfit'] text-2xl font-extrabold text-white sm:text-3xl">
              {s.heading}
            </h2>
            <div className="text-royale-muted mt-4 space-y-4 text-[16px] leading-relaxed">
              {s.paragraphs.map((p) => (
                <p key={p}>
                  <GuideText text={p} />
                </p>
              ))}
              {s.list &&
                (s.list.ordered ? (
                  <ol className="list-decimal space-y-2 pl-6">
                    {s.list.items.map((i) => (
                      <li key={i}>
                        <GuideText text={i} />
                      </li>
                    ))}
                  </ol>
                ) : (
                  <ul className="list-disc space-y-2 pl-6">
                    {s.list.items.map((i) => (
                      <li key={i}>
                        <GuideText text={i} />
                      </li>
                    ))}
                  </ul>
                ))}
              {s.after?.map((p) => (
                <p key={p}>
                  <GuideText text={p} />
                </p>
              ))}
            </div>
          </section>
        ))}

        <section id="faq" className="mt-12 scroll-mt-32">
          <h2 className="font-['Outfit'] text-2xl font-extrabold text-white sm:text-3xl">
            Frequently asked questions
          </h2>
          <div className="royale-faq mt-5 flex flex-col gap-3">
            {guide.faqs.map((f) => (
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

        <p className="text-royale-muted mt-10 text-sm leading-relaxed">
          18+ only. No purchase necessary. Void where prohibited. Availability varies by state. This
          guide is general information, not legal or financial advice. Play responsibly: see our{' '}
          <Link href="/responsible-gaming" className="text-royale-gold font-bold underline">
            responsible gaming
          </Link>{' '}
          page.
        </p>

        <AuthorBox dateModified={guide.dateModified} />

        {relatedGuides.length > 0 && (
          <section className="mt-12">
            <h2 className="font-['Outfit'] text-2xl font-extrabold text-white">More guides</h2>
            <ul className="mt-4 grid items-start gap-3 sm:grid-cols-2">
              {relatedGuides.map((g) => (
                <li key={g.slug} className="royale-card rounded-2xl p-4">
                  <Link href={`${GUIDES_PATH}/${g.slug}`} className="block">
                    <span className="font-['Outfit'] text-lg font-extrabold text-white">
                      {g.title}
                    </span>
                    <span className="text-royale-muted mt-1 block text-sm">{g.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {relatedPosts.length > 0 && (
          <section className="mt-12">
            <h2 className="font-['Outfit'] text-2xl font-extrabold text-white">Related posts</h2>
            <ul className="mt-4 grid items-start gap-3 sm:grid-cols-2">
              {relatedPosts.map((p) => (
                <li key={p.slug} className="royale-card rounded-2xl p-4">
                  <Link href={`/blog/${p.slug}`} className="block">
                    <span className="font-['Outfit'] text-lg font-extrabold text-white">
                      {p.title}
                    </span>
                    <span className="text-royale-muted mt-1 block text-sm">{p.excerpt}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {relatedGames.length > 0 && (
          <section className="mt-12">
            <h2 className="font-['Outfit'] text-2xl font-extrabold text-white">Related games</h2>
            <ul className="mt-4 grid grid-cols-3 gap-3 sm:gap-5">
              {relatedGames.map((g) => (
                <li key={g.slug} className="royale-card flex flex-col rounded-2xl p-3">
                  <Link href={`/games/${g.slug}`} className="block">
                    <GameLogo
                      src={g.logo}
                      alt={g.logoAlt}
                      bg={g.tileBg}
                      sizes="(max-width:768px) 30vw, 200px"
                      className="royale-tile w-full rounded-xl"
                    />
                    <span className="mt-3 block font-['Outfit'] text-sm font-extrabold text-white sm:text-base">
                      {g.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </div>
  );
}
