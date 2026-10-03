import React from 'react';
import type { Metadata } from 'next';
import { Pill } from '@/components/ui/pill';
import { FeaturedPostBanner } from '@/components/blog/featured-post-banner';
import { BlogListingView } from '@/components/blog/blog-listing-view';
import { featuredBlogPost, blogPosts } from '@/content/blog';

export const metadata: Metadata = {
  title: 'Blog, News & Strategy Guides | 99sweepstakes',
  description:
    'Read the latest sweepstakes casino guides, game announcements, payout tutorials, and affiliate marketing strategies from the 99sweepstakes team.',
  alternates: {
    canonical: 'https://99sweepstakes.com/blog',
  },
  openGraph: {
    title: '99sweepstakes Blog – Latest News & Guides',
    description:
      'Tips, strategies, and platform updates. Learn how to maximize your Sweeps Coins and win daily jackpots.',
    url: 'https://99sweepstakes.com/blog',
  },
};

export default function BlogPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: '99sweepstakes Blog',
    description: 'Tips, strategies, and platform updates from the 99sweepstakes team.',
    url: 'https://99sweepstakes.com/blog',
  };

  return (
    <div className="pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Section (Figma 34:2169, 240h) */}
      <section className="relative overflow-hidden pt-8 pb-12 text-center">
        {/* Subtle Glow */}
        <div
          className="pointer-events-none absolute top-10 left-1/2 h-[400px] w-[800px] -translate-x-1/2 rounded-full bg-[var(--accent-magenta)] opacity-35 blur-[130px]"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-[1140px] px-6">
          <div className="flex justify-center">
            <Pill tint="purple">99SWEEPSTAKES BLOG</Pill>
          </div>

          <h1 className="mt-4 font-['Outfit'] text-5xl font-black tracking-tight text-[var(--text-strong)] sm:text-6xl lg:text-[64px]">
            Latest News &amp; Guides
          </h1>

          <p className="mx-auto mt-4 max-w-[640px] font-['Inter'] text-lg text-[var(--text-body)] sm:text-xl">
            Tips, strategies, and platform updates from the 99sweepstakes team.
          </p>
        </div>
      </section>

      {/* Featured Post Banner (Figma 34:2174, 1140x420, r32) */}
      <section className="mx-auto max-w-[1140px] px-6 pb-14">
        <FeaturedPostBanner post={featuredBlogPost} />
      </section>

      {/* 3x2 Article Grid with Client Pagination (Figma 34:2189) */}
      <section className="mx-auto max-w-[1140px] px-6">
        <BlogListingView posts={blogPosts} />
      </section>
    </div>
  );
}
