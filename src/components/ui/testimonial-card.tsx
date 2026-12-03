import React from 'react';
import { Quote } from 'lucide-react';
import { GlassCard } from './glass-card';
import { StarRating } from './star-rating';

export interface TestimonialCardProps {
  quote: string;
  author: string;
  role: string;
  rating?: number;
  isHighlighted?: boolean;
  avatarUrl?: string;
  className?: string;
}

export const TestimonialCard: React.FC<TestimonialCardProps> = ({
  quote,
  author,
  role,
  rating = 5,
  isHighlighted = false,
  className = '',
}) => {
  return (
    <GlassCard
      radius={24}
      borderStrong={isHighlighted}
      hoverable
      className={`relative flex flex-col justify-between p-8 ${className}`}
    >
      <div>
        <div className="flex items-center justify-between">
          <StarRating rating={rating} size={14} />
          <Quote className="h-7 w-7 text-[var(--primary-text)] opacity-80" aria-hidden="true" />
        </div>
        <p className="mt-4 font-['Inter'] text-[15px] leading-relaxed text-[var(--text-heading)] italic sm:text-[16px]">
          &ldquo;{quote}&rdquo;
        </p>
      </div>

      <div className="mt-6 flex items-center gap-3 border-t border-[var(--border)] pt-4">
        <div className="bg-gradient-cta flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--tint-purple-border-badge)] font-['Outfit'] text-sm font-bold text-white">
          {author.charAt(0)}
        </div>
        <div className="flex flex-col">
          <span className="font-['Outfit'] text-[14px] font-bold text-[var(--text-strong)]">
            {author}
          </span>
          <span className="font-['Inter'] text-[13px] text-[var(--text-muted)]">{role}</span>
        </div>
      </div>
    </GlassCard>
  );
};
