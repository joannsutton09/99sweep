import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Pill } from '@/components/ui/pill';
import { Button } from '@/components/ui/button';
import { BlogPostItem } from './blog-card';

export interface FeaturedPostBannerProps {
  post: BlogPostItem;
  className?: string;
}

export const FeaturedPostBanner: React.FC<FeaturedPostBannerProps> = ({ post, className = '' }) => {
  return (
    <div
      className={`relative mx-auto w-full max-w-[1140px] overflow-hidden rounded-[32px] border-2 border-[var(--tint-purple-border-badge)] bg-[var(--bg-card-solid)] p-8 shadow-[0_24px_60px_rgba(4,5,14,0.6),0_0_60px_rgba(124,61,255,0.25)] sm:p-14 ${className}`}
    >
      {/* Background artwork overlay */}
      <div className="cover-art pointer-events-none absolute inset-0 z-0" />
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[var(--bg-deep)]/90 via-[var(--bg-deep)]/70 to-transparent" />

      <div className="relative z-20 grid items-center gap-8 lg:grid-cols-[1fr_minmax(0,460px)]">
        <div className="flex max-w-2xl flex-col items-start gap-4 lg:order-1">
          <Pill tint="amber" size="sm">
            FEATURED ARTICLE
          </Pill>

          <Link href={`/blog/${post.slug}`}>
            <h2 className="font-['Outfit'] text-3xl leading-tight font-black text-white transition-colors hover:text-[var(--accent)] sm:text-[44px]">
              {post.title}
            </h2>
          </Link>

          <p className="font-['Inter'] text-base leading-relaxed text-[var(--text-body)] sm:text-lg">
            {post.excerpt}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-[var(--text-body)] sm:text-base">
            <span>By {post.author}</span>
            <span>•</span>
            <span>{post.date}</span>
            <span>•</span>
            <span className="font-bold text-[var(--accent)]">{post.readMinutes} Min Read</span>
          </div>

          <div className="mt-4">
            <Button href={`/blog/${post.slug}`} variant="primary-gradient" size="lg">
              Read More
            </Button>
          </div>
        </div>
        {post.image && (
          <Link
            href={`/blog/${post.slug}`}
            className="relative block aspect-[1200/630] w-full overflow-hidden rounded-2xl border border-[var(--border-strong)] shadow-[0_0_44px_rgba(124,61,255,0.3)] lg:order-2"
          >
            <Image
              src={post.image}
              alt={post.imageAlt ?? post.title}
              fill
              sizes="(max-width: 1024px) 90vw, 460px"
              quality={75}
              className="object-cover"
            />
          </Link>
        )}
      </div>
    </div>
  );
};
