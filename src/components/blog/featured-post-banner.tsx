import React from 'react';
import Link from 'next/link';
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
      className={`relative mx-auto w-full max-w-[1140px] overflow-hidden rounded-[32px] border border-[var(--border-strong)] bg-[#121224] p-8 shadow-2xl sm:p-14 ${className}`}
    >
      {/* Background artwork overlay */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#0A0A12] via-[#0A0A12]/90 to-transparent" />

      <div className="relative z-20 flex max-w-2xl flex-col items-start gap-4">
        <Pill tint="amber" size="sm">
          FEATURED ARTICLE
        </Pill>

        <Link href={`/blog/${post.slug}`}>
          <h2 className="font-['Outfit'] text-2xl leading-tight font-black text-white transition-colors hover:text-[var(--primary)] sm:text-4xl">
            {post.title}
          </h2>
        </Link>

        <p className="font-['Inter'] text-sm leading-relaxed text-[var(--text-body)] sm:text-base">
          {post.excerpt}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[var(--text-body)] sm:text-sm">
          <span>By {post.author}</span>
          <span>•</span>
          <span>{post.date}</span>
          <span>•</span>
          <span className="font-bold text-[var(--accent)]">{post.readMinutes} Min Read</span>
        </div>

        <div className="mt-4">
          <Button href={`/blog/${post.slug}`} variant="primary-gradient" size="md">
            Read More
          </Button>
        </div>
      </div>
    </div>
  );
};
