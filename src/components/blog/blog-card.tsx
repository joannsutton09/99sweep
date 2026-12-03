import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { GlassCard } from '@/components/ui/glass-card';
import { Pill, PillTint } from '@/components/ui/pill';

export interface BlogPostItem {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  date: string;
  readMinutes: number | string;
  coverUrl?: string;
  /** Feature image (public path) and its alt text. */
  image?: string;
  imageAlt?: string;
  isFeatured?: boolean;
  categoryTint?: PillTint;
}

export interface BlogCardProps {
  post: BlogPostItem;
  className?: string;
}

const CATEGORY_TINTS: PillTint[] = ['purple', 'magenta', 'amber', 'green'];

/** Stable colour per category label so each category reads as its own colour-coded badge. */
export const categoryTint = (category: string): PillTint => {
  let hash = 0;
  for (let i = 0; i < category.length; i += 1) hash = (hash * 31 + category.charCodeAt(i)) >>> 0;
  return CATEGORY_TINTS[hash % CATEGORY_TINTS.length];
};

export const BlogCard: React.FC<BlogCardProps> = ({ post, className = '' }) => {
  return (
    <GlassCard
      radius={24}
      hoverable
      className={`group flex flex-col justify-between overflow-hidden p-5 ${className}`}
    >
      <div>
        {/* Feature image */}
        <div className="relative aspect-[1200/630] w-full overflow-hidden rounded-2xl border border-[var(--border-strong)]">
          {post.image ? (
            <Image
              src={post.image}
              alt={post.imageAlt ?? post.title}
              fill
              sizes="(max-width: 768px) 90vw, 360px"
              quality={75}
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="cover-art flex h-full w-full items-center justify-center font-['Outfit'] text-2xl font-black text-white/50 transition-transform duration-300 group-hover:scale-105">
              {post.category}
            </div>
          )}
          {!post.image && (
            <div className="absolute top-3 left-3">
              <Pill
                tint={post.categoryTint ?? categoryTint(post.category)}
                size="sm"
                className="bg-[var(--bg-base)]/80"
              >
                {post.category}
              </Pill>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="mt-5">
          {post.image && (
            <Pill tint={post.categoryTint ?? categoryTint(post.category)} size="sm">
              {post.category}
            </Pill>
          )}
          <Link href={`/blog/${post.slug}`}>
            <h3
              className={`${post.image ? 'mt-3' : ''}line-clamp-2 font-['Outfit'] text-[20px] leading-snug font-extrabold text-[var(--text-strong)] transition-colors group-hover:text-[var(--primary-text)]`}
            >
              {post.title}
            </h3>
          </Link>
          <p className="mt-2.5 line-clamp-3 font-['Inter'] text-[15px] leading-relaxed text-[var(--text-body)]">
            {post.excerpt}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-4 text-sm">
        <div className="flex items-center gap-2.5">
          <div className="bg-gradient-cta flex h-9 w-9 items-center justify-center rounded-full font-['Outfit'] font-bold text-white">
            {post.author.charAt(0)}
          </div>
          <div className="flex flex-col">
            <span className="font-medium text-[var(--text-heading)]">{post.author}</span>
            <span className="text-[var(--text-muted)]">{post.date}</span>
          </div>
        </div>
        <span className="rounded-full border border-[var(--tint-amber-border)] bg-[var(--tint-amber-bg)] px-3 py-1 font-bold text-[var(--accent)]">
          {post.readMinutes} Min Read
        </span>
      </div>
    </GlassCard>
  );
};
