import React from 'react';
import { GlassCard } from './glass-card';
import { Badge, BadgeType } from './badge';

export interface PromoCardProps {
  badgeType?: BadgeType;
  badgeLabel?: string;
  badgeTint?: 'purple' | 'amber' | 'green';
  title: string;
  description: string;
  className?: string;
}

export const PromoCard: React.FC<PromoCardProps> = ({
  badgeType,
  badgeLabel,
  badgeTint = 'purple',
  title,
  description,
  className = '',
}) => {
  const resolvedBadgeType: BadgeType =
    badgeType ||
    (badgeTint === 'purple'
      ? 'promo-purple'
      : badgeTint === 'amber'
        ? 'promo-amber'
        : 'promo-green');

  // Colour-coded top accent + soft tinted glow so reward cards never blend into the page
  const accent =
    badgeTint === 'amber'
      ? 'border-t-[var(--accent)] shadow-[0_10px_34px_rgba(255,197,46,0.14)]'
      : badgeTint === 'green'
        ? 'border-t-[var(--success)] shadow-[0_10px_34px_rgba(25,211,154,0.14)]'
        : 'border-t-[var(--primary-hover)] shadow-[0_10px_34px_rgba(124,61,255,0.2)]';

  return (
    <GlassCard
      radius={24}
      borderStrong
      hoverable
      className={`flex flex-col border-t-4 p-8 ${accent} ${className}`}
    >
      <div>
        <Badge type={resolvedBadgeType} label={badgeLabel} />
      </div>
      <h3 className="mt-4 font-['Outfit'] text-[24px] font-extrabold text-white">{title}</h3>
      <p className="mt-2.5 font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body)]">
        {description}
      </p>
    </GlassCard>
  );
};
