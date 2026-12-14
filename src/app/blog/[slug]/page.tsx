import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Clock, Calendar } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Pill } from '@/components/ui/pill';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { FeatureImage } from '@/components/ui/feature-image';
import { GuideText } from '@/components/guides/guide-text';
import { allBlogPosts, getBlogPostBySlug } from '@/content/blog';
import { getGuideBySlug } from '@/content/guides';
import { getGameBySlug } from '@/lib/games';
import { organizationRef, personRef } from '@/components/seo/json-ld';
import { AuthorAvatar, AuthorBox } from '@/components/author/author-box';
import { AUTHOR_PATH } from '@/content/authors';
import { buildMetadata, formatDate } from '@/lib/seo';

const LINK_CLASS = 'font-bold text-[var(--accent)] underline';

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return allBlogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return {
      title: 'Post Not Found | 99Sweepstakes Blog',
    };
  }

  return buildMetadata({
    path: `/blog/${post.slug}`,
    title: `${post.seoTitle ?? post.title} | 99Sweepstakes`,
    description: post.metaDescription ?? post.excerpt,
    image: post.ogImage,
    imageAlt: post.imageAlt,
    imageWidth: 1200,
    imageHeight: 630,
    type: 'article',
    publishedTime: post.datePublished,
    modifiedTime: post.dateModified,
    authors: [post.author],
    noindex: post.noindex,
  });
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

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
        name: 'Blog',
        item: 'https://99sweepstakes.com/blog',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: `https://99sweepstakes.com/blog/${post.slug}`,
      },
    ],
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.metaDescription ?? post.excerpt,
    image: [post.ogImage],
    author: personRef,
    datePublished: post.datePublished,
    dateModified: post.dateModified,
    publisher: organizationRef,
    mainEntityOfPage: `https://99sweepstakes.com/blog/${post.slug}`,
  };

  const relatedGuides = post.relatedGuides.flatMap((g) => getGuideBySlug(g) ?? []);
  const relatedPosts = post.relatedPosts.flatMap((p) => getBlogPostBySlug(p) ?? []);
  const relatedGames = post.relatedGames.flatMap((g) => getGameBySlug(g) ?? []);

  return (
    <div className="pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb Section */}
      <div className="mx-auto max-w-[900px] px-6 pt-4">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Blog', href: '/blog' },
            { label: post.title },
          ]}
        />
      </div>

      {/* Article Header & Content */}
      <article className="mx-auto mt-6 max-w-[900px] px-6">
        <div className="flex items-center gap-2">
          <Pill tint={post.categoryTint || 'purple'}>{post.category}</Pill>
        </div>

        <h1 className="mt-4 font-['Outfit'] text-3xl leading-tight font-black tracking-tight text-[var(--text-strong)] sm:text-4xl lg:text-[48px]">
          {post.title}
        </h1>

        <div className="mt-6 flex flex-wrap items-center gap-6 border-b border-[var(--border)] pb-6 font-['Inter'] text-base text-[var(--text-body)]">
          <div className="flex items-center gap-2">
            <AuthorAvatar size={28} lazy={false} />
            <span>
              By{' '}
              <Link href={AUTHOR_PATH} rel="author" className="inline-flex min-h-[44px] items-center font-semibold hover:underline">
                {post.author}
              </Link>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[var(--primary-text)]" />
            <span>
              Published <time dateTime={post.datePublished}>{formatDate(post.datePublished)}</time>
              {post.dateModified !== post.datePublished && (
                <>
                  {' · '}Updated{' '}
                  <time dateTime={post.dateModified}>{formatDate(post.dateModified)}</time>
                </>
              )}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[var(--accent)]" />
            <span className="font-semibold text-[var(--accent)]">{post.readTime}</span>
          </div>
        </div>

        {/* Feature image */}
        <FeatureImage src={post.image} alt={post.imageAlt} priority className="mt-8" />

        {/* Body Content */}
        <div className="mt-10 font-['Inter'] text-[17px] leading-[1.8] text-[var(--text-body)] sm:text-[18px]">
          {post.sections.map((section, i) => (
            <section key={section.heading ?? i} className={i === 0 ? '' : 'mt-10'}>
              {section.heading && (
                <h2 className="font-['Outfit'] text-2xl font-extrabold text-[var(--text-strong)] sm:text-3xl">
                  {section.heading}
                </h2>
              )}
              <div className={`space-y-6 ${section.heading ? 'mt-4' : ''}`}>
                {section.paragraphs.map((para) => (
                  <p key={para}>
                    <GuideText text={para} linkClassName={LINK_CLASS} />
                  </p>
                ))}
                {section.list &&
                  (section.list.ordered ? (
                    <ol className="list-decimal space-y-3 pl-6">
                      {section.list.items.map((item) => (
                        <li key={item}>
                          <GuideText text={item} linkClassName={LINK_CLASS} />
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <ul className="list-disc space-y-3 pl-6">
                      {section.list.items.map((item) => (
                        <li key={item}>
                          <GuideText text={item} linkClassName={LINK_CLASS} />
                        </li>
                      ))}
                    </ul>
                  ))}
              </div>
            </section>
          ))}
        </div>
        <p className="mt-8 font-['Inter'] text-[16px] text-[var(--text-body)]">
          Ready to play? Explore{' '}
          <Link href="/games" className={LINK_CLASS}>
            all sweepstakes games
          </Link>{' '}
          or read the{' '}
          <Link href="/rules" className={LINK_CLASS}>
            sweepstakes game rules
          </Link>
          . 18+ only. No purchase necessary. Void where prohibited.
        </p>

        <AuthorBox dateModified={post.dateModified} />

        {/* Related guides & posts */}
        <section className="mt-14" aria-labelledby="related-heading">
          <h2
            id="related-heading"
            className="font-['Outfit'] text-2xl font-extrabold text-[var(--text-strong)]"
          >
            Related guides &amp; posts
          </h2>
          <ul className="mt-4 grid items-start gap-3 sm:grid-cols-2">
            {relatedGuides.map((g) => (
              <li key={g.slug}>
                <Link
                  href={`/guides/${g.slug}`}
                  className="block h-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card-solid)] p-4 transition-colors hover:border-[var(--accent)]"
                >
                  <span className="font-['Inter'] text-xs font-bold tracking-wide text-[var(--accent)]">
                    GUIDE
                  </span>
                  <span className="mt-1 block font-['Outfit'] text-lg font-extrabold text-white">
                    {g.title}
                  </span>
                  <span className="mt-1 block font-['Inter'] text-sm text-[var(--text-body)]">
                    {g.summary}
                  </span>
                </Link>
              </li>
            ))}
            {relatedPosts.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/blog/${p.slug}`}
                  className="block h-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card-solid)] p-4 transition-colors hover:border-[var(--accent)]"
                >
                  <span className="font-['Inter'] text-xs font-bold tracking-wide text-[var(--primary-text)]">
                    BLOG POST
                  </span>
                  <span className="mt-1 block font-['Outfit'] text-lg font-extrabold text-white">
                    {p.title}
                  </span>
                  <span className="mt-1 block font-['Inter'] text-sm text-[var(--text-body)]">
                    {p.excerpt}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {relatedGames.length > 0 && (
            <p className="mt-4 font-['Inter'] text-[16px] text-[var(--text-body)]">
              Games mentioned:{' '}
              {relatedGames.map((g, i) => (
                <React.Fragment key={g.slug}>
                  {i > 0 && ', '}
                  <Link href={`/games/${g.slug}`} className={LINK_CLASS}>
                    {g.title}
                  </Link>
                </React.Fragment>
              ))}
              .
            </p>
          )}
        </section>

        {/* Navigation / Action Footer */}
        <div className="mt-14 flex flex-col items-center justify-between gap-6 border-t border-[var(--border)] pt-8 sm:flex-row">
          <Link
            href="/blog"
            className="flex min-h-[44px] items-center gap-2 font-['Inter'] text-sm font-bold text-[var(--primary-text)] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Articles
          </Link>

          <div className="flex items-center gap-3">
            <Button href="/games" variant="primary-gradient" size="md">
              Start Playing Free
            </Button>
          </div>
        </div>

        {/* Newsletter / Notice Box */}
        <div className="mt-12">
          <GlassCard
            radius={20}
            className="gap-6 p-8 text-center sm:flex sm:items-center sm:justify-between sm:text-left"
            isSolid
          >
            <div>
              <h3 className="font-['Outfit'] text-xl font-bold text-white">
                Get the Latest Sweepstakes News
              </h3>
              <p className="mt-1 font-['Inter'] text-sm text-[var(--text-body)] sm:text-base">
                Subscribe to weekly promotion alerts, new game drops, and bonus codes.
              </p>
            </div>
            <div className="mt-4 shrink-0 sm:mt-0">
              <Button href="/games" variant="secondary-outline" size="sm">
                Join Free
              </Button>
            </div>
          </GlassCard>
        </div>
      </article>
    </div>
  );
}
