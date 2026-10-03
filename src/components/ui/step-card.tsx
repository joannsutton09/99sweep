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
      borderStrong
      hoverable
      className={`flex flex-col border-t-4 border-t-[var(--accent-magenta)] p-8 shadow-[0_10px_34px_rgba(230,41,184,0.14)] ${className}`}
    >
      <span
        className="text-gradient-brand font-['Outfit'] text-5xl font-black select-none sm:text-6xl"
        aria-hidden="true"
      >
        {stepNumber}
      </span>
      <h3 className="mt-4 font-['Outfit'] text-[22px] font-extrabold text-white">{title}</h3>
      <p className="mt-2.5 font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body)]">
        {description}
      </p>
    </GlassCard>
  );
};
