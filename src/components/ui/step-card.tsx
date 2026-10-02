import React from 'react';
import { GlassCard } from './glass-card';

export interface StepCardProps {
  step: string;
  title: string;
  description: string;
  isSolid?: boolean;
  className?: string;
}

export const StepCard: React.FC<StepCardProps> = ({
  step,
  title,
  description,
  isSolid = false,
  className = '',
}) => {
  return (
    <GlassCard
      isSolid={isSolid}
      radius={24}
      hoverable
      className={`flex flex-col p-8 transition-transform duration-200 ${className}`}
    >
      <span
        className="font-['Outfit'] text-4xl font-black text-[var(--primary)] opacity-35 select-none sm:text-5xl"
        aria-hidden="true"
      >
        {step}
      </span>
      <h3 className="mt-4 font-['Outfit'] text-[20px] font-extrabold text-[var(--text-heading)]">
        {title}
      </h3>
      <p className="mt-2.5 font-['Inter'] text-[14px] leading-relaxed text-[var(--text-body)]">
        {description}
      </p>
    </GlassCard>
  );
};
