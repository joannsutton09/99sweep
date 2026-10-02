'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  variant?: 'numbered' | 'with-next-label';
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  variant = 'numbered',
  className = '',
}) => {
  if (totalPages <= 1) return null;

  // Generate page numbers with ellipsis
  const getPages = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage, '...', totalPages);
      }
    }
    return pages;
  };

  return (
    <nav
      className={`flex items-center justify-center gap-2 ${className}`}
      aria-label="Pagination Navigation"
    >
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className="glass-card flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-body)] transition-all hover:border-[var(--border-strong)] hover:text-white disabled:pointer-events-none disabled:opacity-40"
        aria-label="Previous Page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {getPages().map((page, idx) => {
        if (typeof page === 'string') {
          return (
            <span
              key={`ellipsis-${idx}`}
              className="flex h-10 w-8 items-center justify-center font-['Outfit'] text-sm text-[var(--text-muted)]"
            >
              …
            </span>
          );
        }

        const isActive = page === currentPage;
        return (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex h-10 min-w-[40px] items-center justify-center rounded-full px-3 font-['Outfit'] text-[14px] font-bold transition-all ${
              isActive
                ? 'shadow-cta-glow bg-[var(--primary)] text-white'
                : 'glass-card text-[var(--text-body)] hover:border-[var(--border-strong)] hover:text-white'
            }`}
          >
            {page}
          </button>
        );
      })}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className={`glass-card flex h-10 items-center justify-center rounded-full text-[var(--text-body)] transition-all hover:border-[var(--border-strong)] hover:text-white disabled:pointer-events-none disabled:opacity-40 ${
          variant === 'with-next-label' ? 'gap-1 px-4 text-[13px] font-bold' : 'w-10'
        }`}
        aria-label="Next Page"
      >
        {variant === 'with-next-label' && <span>Next</span>}
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
};
