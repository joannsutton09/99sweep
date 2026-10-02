import React from 'react';
import { GlassCard } from './glass-card';
import { Badge, BadgeType } from './badge';

export interface PromoCardProps {
  badgeType: BadgeType;
  badgeLabel?: string;
  title: string;
  description: string;
  className?: string;
}

export const PromoCard: React.FC<PromoCardProps> = ({
  badgeType,
  badgeLabel,
  title,
  description,
  className = '',
}) => {
  return (
    <GlassCard radius={24} hoverable className={`flex flex-col p-8 ${className}`}>
      <div>
        <Badge type={badgeType} label={badgeLabel} />
      </div>
      <h3 className="mt-4 font-['Outfit'] text-[22px] font-extrabold text-[var(--text-heading)]">
        {title}
      </h3>
      <p className="mt-2.5 font-['Inter'] text-[14px] leading-relaxed text-[var(--text-body)]">
        {description}
      </p>
    </GlassCard>
  );
};
