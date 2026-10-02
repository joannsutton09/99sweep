import React from 'react';
import type { Metadata } from 'next';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Pill } from '@/components/ui/pill';
import { FeaturedPostBanner } from '@/components/blog/featured-post-banner';
import { BlogListingView } from '@/components/blog/blog-listing-view';
import { featuredBlogPost, blogPosts } from '@/content/blog';

export const metadata: Metadata = {
  title: 'Blog, News & Strategy Guides | 99sweepstakes',
  description:
    'Read the latest sweepstakes casino guides, game announcements, payout tutorials, and affiliate marketing strategies from the 99sweepstakes team.',
  openGraph: {
    title: '99sweepstakes Blog – Latest News & Guides',
    description:
      'Tips, strategies, and platform updates. Learn how to maximize your Sweeps Coins and win daily jackpots.',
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
    <div className="min-h-screen bg-[var(--bg-base)] text-white flex flex-col justify-between selection:bg-[var(--primary)] selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar />

      <main className="flex-1 pb-24 pt-28">
        {/* Hero Section (Figma 34:2169, 240h) */}
        <section className="relative pt-8 pb-12 text-center overflow-hidden">
          {/* Subtle Glow */}
          <div
            className="pointer-events-none absolute left-1/2 top-10 -translate-x-1/2 w-[600px] h-[300px] opacity-15 blur-[130px] rounded-full bg-[var(--primary)]"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-[1140px] px-6">
            <div className="flex justify-center">
              <Pill tint="purple">
                99SWEEPSTAKES BLOG
              </Pill>
            </div>

            <h1 className="mt-4 font-['Outfit'] text-4xl sm:text-5xl lg:text-[56px] font-black tracking-tight text-[var(--text-heading)]">
              Latest News &amp; Guides
            </h1>

            <p className="mt-4 mx-auto max-w-[640px] font-['Inter'] text-base sm:text-lg text-[var(--text-body)]">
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
      </main>

      <Footer />
    </div>
  );
}
