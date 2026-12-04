import React from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { rulesSummary, RULES_PATH } from '@/content/rules';

export const RulesSummary: React.FC<{ className?: string; heading?: string }> = ({
  className = '',
  heading = 'Game Rules (apply to all games)',
}) => (
  <div className={`royale-card self-start rounded-3xl p-6 sm:p-8 ${className}`}>
    <h2 className="font-['Outfit'] text-2xl font-black text-white sm:text-[28px]">{heading}</h2>
    <ul className="mt-6 flex flex-col gap-3">
      {rulesSummary.map((item) => (
        <li
          key={item}
          className="flex items-start gap-3 font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body)]"
        >
          <Check className="mt-1 h-4 w-4 shrink-0 text-[var(--success)]" aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
    <Link
      href={RULES_PATH}
      className="mt-6 inline-flex min-h-[44px] items-center font-['Inter'] text-[15px] font-extrabold text-[var(--accent)] underline"
    >
      Read the full game rules
    </Link>
  </div>
);
