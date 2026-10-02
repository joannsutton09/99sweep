import React from 'react';
import { GlassCard } from './glass-card';

export interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  iconVariant?: 'purple' | 'green' | 'amber';
  className?: string;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({
  icon,
  title,
  description,
  iconVariant = 'purple',
  className = '',
}) => {
  const iconRingClasses = {
    purple: 'border-[var(--tint-purple-border)] bg-[var(--tint-purple-bg)] text-[var(--primary)]',
    green:
      'border-[var(--tint-green-border)] bg-[var(--tint-green-bg)] text-[var(--success)] shadow-[0_0_12px_rgba(16,185,129,0.15)]',
    amber: 'border-[var(--tint-amber-border)] bg-[var(--tint-amber-bg)] text-[var(--accent)]',
  }[iconVariant];

  return (
    <GlassCard radius={24} hoverable className={`flex flex-col p-8 ${className}`}>
      <div
        className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${iconRingClasses}`}
      >
        {icon}
      </div>
      <h3 className="mt-6 font-['Outfit'] text-[20px] font-extrabold text-[var(--text-heading)]">
        {title}
      </h3>
      <p className="mt-2.5 font-['Inter'] text-[14px] leading-relaxed text-[var(--text-body)]">
        {description}
      </p>
    </GlassCard>
  );
};
