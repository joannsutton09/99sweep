'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { FaqItem } from '@/content/faqs';

export interface AccordionProps {
  items: FaqItem[];
  layout?: 'list' | 'grid';
  className?: string;
  allowMultiple?: boolean;
}

export const Accordion: React.FC<AccordionProps> = ({
  items,
  layout = 'list',
  className = '',
  allowMultiple = false,
}) => {
  const [openIds, setOpenIds] = useState<string[]>([]);

  const toggle = (id: string) => {
    if (allowMultiple) {
      setOpenIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
    } else {
      setOpenIds((prev) => (prev.includes(id) ? [] : [id]));
    }
  };

  const containerClasses =
    layout === 'grid' ? 'grid grid-cols-1 items-start md:grid-cols-2 gap-4' : 'flex flex-col gap-3';

  return (
    <div className={`${containerClasses} mx-auto w-full max-w-[1140px] ${className}`}>
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        return (
          <div
            key={item.id}
            className={`shadow-card overflow-hidden rounded-[20px] border transition-all duration-200 ${
              isOpen
                ? 'glass-card-strong border-[var(--primary-hover)] shadow-[0_0_28px_rgba(124,61,255,0.25)]'
                : 'glass-card hover:border-[var(--border-strong)]'
            }`}
          >
            <button
              type="button"
              onClick={() => toggle(item.id)}
              aria-expanded={isOpen}
              className="flex min-h-[88px] w-full items-center justify-between p-6 text-left transition-colors focus-visible:ring-2 focus-visible:ring-[var(--gold)] focus-visible:outline-none focus-visible:ring-inset"
            >
              <span className="pr-4 font-['Inter'] text-[16px] font-semibold text-[var(--text-heading)] sm:text-[17px]">
                {item.question}
              </span>
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--surface-chip)] text-[var(--text-heading)] transition-transform duration-200 ${
                  isOpen ? 'rotate-45 bg-[var(--primary)] text-white' : ''
                }`}
                aria-hidden="true"
              >
                <Plus className="h-4 w-4" />
              </div>
            </button>
            {isOpen && (
              <div
                className="px-6 pt-1 pb-6 text-[15px] leading-relaxed text-[var(--text-body)]"
                role="region"
              >
                <p>{item.answer}</p>
                {item.isDraft && (
                  <span className="mt-2 inline-block rounded bg-[var(--tint-amber-bg)] px-2 py-0.5 text-[12px] font-bold text-[var(--accent)]">
                    Answer pending owner review
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
