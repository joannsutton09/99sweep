import React from 'react';
import Link from 'next/link';
import { GlassCard } from '@/components/ui/glass-card';
import { Pill } from '@/components/ui/pill';

export interface BlogPostItem {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  date: string;
  readMinutes: number | string;
  coverUrl?: string;
  isFeatured?: boolean;
}

export interface BlogCardProps {
  post: BlogPostItem;
  className?: string;
}

export const BlogCard: React.FC<BlogCardProps> = ({ post, className = '' }) => {
  return (
    <GlassCard
      radius={24}
      hoverable
      className={`group flex flex-col justify-between overflow-hidden p-5 ${className}`}
    >
      <div>
        {/* Cover image placeholder */}
        <div className="relative h-[200px] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[#151528]">
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-tr from-[#1E1E34] to-[#0A0A14] font-['Outfit'] text-2xl font-black text-white/20 transition-transform duration-300 group-hover:scale-105">
            {post.category}
          </div>
          <div className="absolute top-3 left-3">
            <Pill tint="purple" size="sm">
              {post.category}
            </Pill>
          </div>
        </div>

        {/* Content */}
        <div className="mt-5">
          <Link href={`/blog/${post.slug}`}>
            <h3 className="line-clamp-2 font-['Outfit'] text-[20px] leading-snug font-extrabold text-[var(--text-strong)] transition-colors group-hover:text-[var(--primary)]">
              {post.title}
            </h3>
          </Link>
          <p className="mt-2.5 line-clamp-3 font-['Inter'] text-[14px] leading-relaxed text-[var(--text-body)]">
            {post.excerpt}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-4 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-chip)] font-['Outfit'] font-bold text-white">
            {post.author.charAt(0)}
          </div>
          <div className="flex flex-col">
            <span className="font-medium text-[var(--text-heading)]">{post.author}</span>
            <span className="text-[var(--text-muted)]">{post.date}</span>
          </div>
        </div>
        <span className="font-semibold text-[var(--accent)]">{post.readMinutes} Min Read</span>
      </div>
    </GlassCard>
  );
};
