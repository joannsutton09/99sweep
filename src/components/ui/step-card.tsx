import React from 'react';
import { GlassCard } from './glass-card';

export interface StepCardProps {
  step?: string;
  number?: string;
  title: string;
  description: string;
  isSolid?: boolean;
  className?: string;
}

export const StepCard: React.FC<StepCardProps> = ({
  step,
  number,
  title,
  description,
  isSolid = false,
  className = '',
}) => {
  const stepNumber = step || number || '01';

  return (
    <GlassCard
      isSolid={isSolid}
      radius={24}
      hoverable
      className={`flex flex-col p-8 transition-transform duration-200 ${className}`}
    >
      <span
        className="text-gradient-brand font-['Outfit'] text-5xl font-black select-none sm:text-6xl"
        aria-hidden="true"
      >
        {stepNumber}
      </span>
      <h3 className="mt-4 font-['Outfit'] text-[20px] font-extrabold text-[var(--text-heading)]">
        {title}
      </h3>
      <p className="mt-2.5 font-['Inter'] text-[15px] leading-relaxed text-[var(--text-body)]">
        {description}
      </p>
    </GlassCard>
  );
};
