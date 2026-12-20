import React from 'react';
import type { Metadata } from 'next';
import { buildMetadata, breadcrumbItems, absoluteUrl, featureImage } from '@/lib/seo';
import { pageSeo } from '@/content/seo';
import { BreadcrumbJsonLd, FaqPageJsonLd, SITE_ORIGIN, WEBSITE_ID } from '@/components/seo/json-ld';
import { Pill } from '@/components/ui/pill';
import { FeatureImage } from '@/components/ui/feature-image';
import { GuideText } from '@/components/guides/guide-text';
import { FeaturedPostBanner } from '@/components/blog/featured-post-banner';
import { BlogCard } from '@/components/blog/blog-card';
import { GuidesStrip } from '@/components/guides/guides-strip';
import { featuredBlogPost, indexableBlogPosts, getBlogPostBySlug } from '@/content/blog';
import {
  BLOG_HUB_IMAGE,
  BLOG_HUB_IMAGE_ALT,
  blogHubIntro,
  blogHubFeaturedContext,
  blogHubGroups,
  blogHubFaqs,
} from '@/content/blog-hub';

const BLOG_PATH = '/blog';

// /blog is the crawlable hub for every indexable blog post: all posts are rendered in the
// server HTML, grouped by topic, with no client-side pagination.
export const metadata: Metadata = buildMetadata({
  ...pageSeo.blog,
  image: featureImage('blog').og,
  imageAlt: BLOG_HUB_IMAGE_ALT,
  imageWidth: 1200,
  imageHeight: 630,
});

function CollectionPageJsonLd() {
  const url = absoluteUrl(BLOG_PATH);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': url,
    url,
    name: 'Sweepstakes Blog: News & Guides',
    description: pageSeo.blog.description,
    isPartOf: { '@id': WEBSITE_ID },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: `${SITE_ORIGIN}${BLOG_HUB_IMAGE}`,
      width: 1200,
      height: 630,
    },
    mainEntity: {
      '@type': 'ItemList',
      name: '99Sweepstakes blog posts',
      numberOfItems: indexableBlogPosts.length,
      itemListElement: indexableBlogPosts.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: p.title,
        url: absoluteUrl(`${BLOG_PATH}/${p.slug}`),
      })),
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export default function BlogPage() {
  const grouped = new Set([featuredBlogPost.slug, ...blogHubGroups.flatMap((g) => g.posts)]);
  // Safety net: any indexable post not assigned to a group still appears once, at the end.
  const ungrouped = indexableBlogPosts.filter((p) => !grouped.has(p.slug));

  return (
    <div className="pb-24">
      <BreadcrumbJsonLd items={breadcrumbItems([pageSeo.blog])} />
      <CollectionPageJsonLd />
      <FaqPageJsonLd faqs={blogHubFaqs} />

      {/* Hero Section (Figma 34:2169, 240h) */}
      <section className="relative overflow-hidden pt-8 pb-10 text-center">
        <div className="relative mx-auto max-w-[1140px] px-6">
          <div className="flex justify-center">
            <Pill tint="purple">99SWEEPSTAKES BLOG</Pill>
          </div>

          <h1 className="mt-4 font-['Outfit'] text-5xl font-black tracking-tight text-[var(--text-strong)] sm:text-6xl lg:text-[64px]">
            Sweepstakes Blog: News &amp; Guides
          </h1>

          <div className="mx-auto mt-5 max-w-[820px] space-y-4 text-left font-['Inter'] text-[17px] leading-relaxed text-[var(--text-body)]">
            {blogHubIntro.map((p) => (
              <p key={p}>
                <GuideText text={p} linkClassName="font-bold text-[var(--accent)] underline" />
              </p>
            ))}
          </div>

          <FeatureImage
            src={BLOG_HUB_IMAGE}
            alt={BLOG_HUB_IMAGE_ALT}
            priority
            sizes="(max-width: 1140px) calc(100vw - 48px), 1092px"
            className="mt-8 text-left"
          />
        </div>
      </section>

      {/* Getting started: featured start post (linked once, from its title) */}
      <section
        id="getting-started"
        aria-labelledby="getting-started-heading"
        className="mx-auto max-w-[1140px] scroll-mt-32 px-6 pb-4"
      >
        <h2
          id="getting-started-heading"
          className="font-['Outfit'] text-2xl font-extrabold text-[var(--text-heading)] sm:text-3xl"
        >
          Getting started on 99Sweepstakes
        </h2>
        <p className="mt-3 max-w-[860px] font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body)]">
          {blogHubFeaturedContext}
        </p>
        <div className="mt-6">
          <FeaturedPostBanner post={featuredBlogPost} singleLink />
        </div>
      </section>

      {/* Topic groups: every other indexable post, server-rendered, no pagination */}
      {blogHubGroups.map((group) => {
        const items = group.posts
          .map((slug) => getBlogPostBySlug(slug))
          .filter((p) => p && !p.noindex);
        return (
          <section
            key={group.id}
            id={group.id}
            aria-labelledby={`${group.id}-heading`}
            className="mx-auto mt-14 max-w-[1140px] scroll-mt-32 px-6"
          >
            <h2
              id={`${group.id}-heading`}
              className="font-['Outfit'] text-2xl font-extrabold text-[var(--text-heading)] sm:text-3xl"
            >
              {group.heading}
            </h2>
            <div className="mt-3 max-w-[860px] space-y-3 font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body)]">
              {group.context.map((p) => (
                <p key={p}>
                  <GuideText text={p} linkClassName="font-bold text-[var(--accent)] underline" />
                </p>
              ))}
            </div>
            <ul className="mt-6 grid grid-cols-1 items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((post) => (
                <li key={post!.slug}>
                  <BlogCard post={post!} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {ungrouped.length > 0 && (
        <section className="mx-auto mt-14 max-w-[1140px] px-6">
          <h2 className="font-['Outfit'] text-2xl font-extrabold text-[var(--text-heading)] sm:text-3xl">
            More articles
          </h2>
          <ul className="mt-6 grid grid-cols-1 items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ungrouped.map((post) => (
              <li key={post.slug}>
                <BlogCard post={post} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Blog FAQ: always visible, matches FAQPage schema */}
      <section
        id="blog-faq"
        aria-labelledby="blog-faq-heading"
        className="mx-auto mt-16 max-w-[1140px] scroll-mt-32 px-6"
      >
        <h2
          id="blog-faq-heading"
          className="font-['Outfit'] text-2xl font-extrabold text-[var(--text-heading)] sm:text-3xl"
        >
          Blog FAQ
        </h2>
        <dl className="mt-6 grid items-start gap-4 md:grid-cols-2">
          {blogHubFaqs.map((f) => (
            <div
              key={f.id}
              className="border-royale-border bg-royale-surface rounded-2xl border px-5 py-4"
            >
              <dt className="font-['Outfit'] font-bold text-white">{f.question}</dt>
              <dd className="text-royale-muted mt-2 text-[15px] leading-relaxed">{f.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <GuidesStrip
        heading="Player guides"
        intro="Want the basics rather than tips? [Browse all sweepstakes guides](/guides) or open one below: each explains a game type or a single platform in plain English."
      />
    </div>
  );
}
