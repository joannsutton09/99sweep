import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { buildMetadata } from '@/lib/seo';
import { pageSeo } from '@/content/seo';
import { BreadcrumbJsonLd } from '@/components/seo/json-ld';
import { breadcrumbItems } from '@/lib/seo';
import { Pill } from '@/components/ui/pill';
import { FeaturedPostBanner } from '@/components/blog/featured-post-banner';
import { BlogListingView } from '@/components/blog/blog-listing-view';
import { GuidesStrip } from '@/components/guides/guides-strip';
import { featuredBlogPost, indexableBlogPosts } from '@/content/blog';

export const metadata: Metadata = buildMetadata(pageSeo.blog);

export default function BlogPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: '99Sweepstakes Blog',
    description: 'Tips, strategies, and platform updates from the 99Sweepstakes team.',
    url: 'https://99sweepstakes.com/blog',
  };

  return (
    <div className="pb-24">
      <BreadcrumbJsonLd items={breadcrumbItems([pageSeo.blog])} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Section (Figma 34:2169, 240h) */}
      <section className="relative overflow-hidden pt-8 pb-12 text-center">
        <div className="relative mx-auto max-w-[1140px] px-6">
          <div className="flex justify-center">
            <Pill tint="purple">99SWEEPSTAKES BLOG</Pill>
          </div>

          <h1 className="mt-4 font-['Outfit'] text-5xl font-black tracking-tight text-[var(--text-strong)] sm:text-6xl lg:text-[64px]">
            Sweepstakes Blog: News &amp; Guides
          </h1>

          <p className="mx-auto mt-4 max-w-[640px] font-['Inter'] text-lg text-[var(--text-body)] sm:text-xl">
            The 99Sweepstakes sweepstakes blog: tips, strategies, and platform updates from our
            team. Ready to play? Browse{' '}
            <Link href="/games" className="font-bold text-[var(--accent)] underline">
              all sweepstakes games
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Featured Post Banner (Figma 34:2174, 1140x420, r32) */}
      <section className="mx-auto max-w-[1140px] px-6 pb-14">
        <FeaturedPostBanner post={featuredBlogPost} />
      </section>

      {/* 3x2 Article Grid with Client Pagination (Figma 34:2189) */}
      <section className="mx-auto max-w-[1140px] px-6">
        <BlogListingView posts={indexableBlogPosts.filter((p) => !p.isFeatured)} />
      </section>

      <GuidesStrip
        heading="Player guides"
        intro="Want the basics rather than tips? [Browse all sweepstakes guides](/guides) or open one below: each explains a game type or a single platform in plain English."
      />
    </div>
  );
}
