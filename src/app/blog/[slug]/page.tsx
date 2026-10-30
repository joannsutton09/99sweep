import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Clock, Calendar, User } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Pill } from '@/components/ui/pill';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { allBlogPosts, getBlogPostBySlug } from '@/content/blog';
import { buildMetadata } from '@/lib/seo';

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
      title: 'Post Not Found | 99sweepstakes Blog',
    };
  }

  return buildMetadata({
    path: `/blog/${post.slug}`,
    title: post.title.length <= 46 ? `${post.title} | 99sweepstakes` : post.title,
    description:
      post.excerpt.length <= 155 ? post.excerpt : `${post.excerpt.slice(0, 152).trimEnd()}...`,
    type: 'article',
    publishedTime: post.date,
    authors: [post.author],
    // Draft posts (placeholder copy pending owner review) stay out of the index.
    noindex: true,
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
    description: post.excerpt,
    author: {
      '@type': 'Person',
      name: post.author,
    },
    datePublished: new Date(post.date).toISOString().slice(0, 10),
    publisher: {
      '@type': 'Organization',
      name: '99sweepstakes',
      url: 'https://99sweepstakes.com',
    },
    mainEntityOfPage: `https://99sweepstakes.com/blog/${post.slug}`,
  };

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
            <User className="h-4 w-4 text-[var(--primary-text)]" />
            <span>{post.author}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[var(--primary-text)]" />
            <span>{post.date}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[var(--accent)]" />
            <span className="font-semibold text-[var(--accent)]">{post.readTime}</span>
          </div>
        </div>

        {/* Hero Cover Graphic */}
        <div className="relative mt-8 h-[260px] w-full overflow-hidden rounded-[24px] border border-[var(--border-strong)] shadow-[0_0_44px_rgba(124,61,255,0.25)] sm:h-[380px]">
          <div className="cover-art flex h-full w-full items-center justify-center p-6 text-center">
            <div className="max-w-md">
              <span className="font-['Outfit'] text-4xl font-black text-white/40 uppercase select-none sm:text-5xl">
                {post.category}
              </span>
              <p className="mt-3 font-['Inter'] text-base text-[var(--text-heading)]">
                {post.excerpt}
              </p>
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className="mt-10 space-y-6 font-['Inter'] text-[17px] leading-[1.8] text-[var(--text-body)] sm:text-[18px]">
          {post.contentParagraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
        <p className="mt-8 font-['Inter'] text-[16px] text-[var(--text-body)]">
          Ready to play? Explore{' '}
          <Link href="/games" className="font-bold text-[var(--accent)] underline">
            all sweepstakes games
          </Link>
          {post.slug.includes('fire-kirin') && (
            <>
              , try{' '}
              <Link href="/games/fire-kirin" className="font-bold text-[var(--accent)] underline">
                Fire Kirin play online
              </Link>
            </>
          )}{' '}
          or read the{' '}
          <Link href="/rules" className="font-bold text-[var(--accent)] underline">
            sweepstakes game rules
          </Link>
          .
        </p>

        {/* Navigation / Action Footer */}
        <div className="mt-14 flex flex-col items-center justify-between gap-6 border-t border-[var(--border)] pt-8 sm:flex-row">
          <Link
            href="/blog"
            className="flex items-center gap-2 font-['Inter'] text-sm font-bold text-[var(--primary-text)] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Articles
          </Link>

          <div className="flex items-center gap-3">
            <Button href="/signup" variant="primary-gradient" size="md">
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
              <h4 className="font-['Outfit'] text-xl font-bold text-white">
                Get the Latest Sweepstakes News
              </h4>
              <p className="mt-1 font-['Inter'] text-sm text-[var(--text-body)] sm:text-base">
                Subscribe to weekly promotion alerts, new game drops, and bonus codes.
              </p>
            </div>
            <div className="mt-4 shrink-0 sm:mt-0">
              <Button href="/signup" variant="secondary-outline" size="sm">
                Join Free
              </Button>
            </div>
          </GlassCard>
        </div>
      </article>
    </div>
  );
}
