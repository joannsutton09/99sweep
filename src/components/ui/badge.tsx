import React from 'react';
import { ShieldCheck, Flame, Sparkles } from 'lucide-react';

export type BadgeType =
  | 'hot'
  | 'hot-spotlight'
  | 'new'
  | 'featured'
  | 'popular'
  | 'rng-verified'
  | 'mega-jackpot'
  | 'promo-purple'
  | 'promo-amber'
  | 'promo-green';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  type?: BadgeType;
  label?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  type = 'hot',
  label,
  className = '',
  children,
  ...props
}) => {
  const badgeConfig = {
    hot: {
      text: label || 'HOT',
      className: 'bg-[var(--danger-strong)] text-white shadow-[0_2px_10px_rgba(214,40,57,0.45)]',
      icon: <Flame className="h-3 w-3" />,
    },
    'hot-spotlight': {
      text: label || 'HOT SPOTLIGHT',
      className:
        'bg-[var(--danger-strong)] text-white shadow-[0_2px_12px_rgba(214,40,57,0.55)] font-black',
      icon: <Flame className="h-3 w-3" />,
    },
    new: {
      text: label || 'NEW',
      className:
        'bg-[var(--success)] text-[var(--on-gold)] shadow-[0_2px_10px_rgba(25,211,154,0.45)]',
      icon: <Sparkles className="h-2.5 w-2.5" />,
    },
    featured: {
      text: label || 'FEATURED',
      className:
        'bg-gradient-gold text-[var(--on-gold)] font-black shadow-[0_2px_12px_rgba(255,197,46,0.4)]',
      icon: null,
    },
    popular: {
      text: label || 'POPULAR',
      className:
        'bg-gradient-gold text-[var(--on-gold)] font-black shadow-[0_2px_12px_rgba(255,197,46,0.4)]',
      icon: null,
    },
    'rng-verified': {
      text: label || 'RNG VERIFIED',
      className:
        'bg-[var(--tint-green-bg)] border border-[var(--tint-green-border)] text-[var(--text-heading)] hover:border-[var(--success)]',
      icon: <ShieldCheck className="h-3 w-3 text-[var(--success)]" />,
    },
    'mega-jackpot': {
      text: label || 'MEGA JACKPOT',
      className:
        'bg-[var(--tint-amber-bg-jackpot)] border border-[var(--tint-amber-border)] text-[var(--accent)] font-extrabold',
      icon: null,
    },
    'promo-purple': {
      text: label || 'NEW PLAYERS',
      className:
        'bg-[var(--tint-purple-bg-badge)] border border-[var(--tint-purple-border-badge)] text-[var(--tint-purple-badge-text)]',
      icon: null,
    },
    'promo-amber': {
      text: label || 'DAILY RECURRING',
      className:
        'bg-[var(--tint-amber-bg-promo)] border border-[var(--tint-amber-border-promo)] text-[var(--accent)]',
      icon: null,
    },
    'promo-green': {
      text: label || 'LIMITED EVENT',
      className:
        'bg-[var(--tint-green-bg-promo)] border border-[var(--tint-green-border-promo)] text-[var(--success)]',
      icon: null,
    },
  }[type];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1 font-['Outfit'] text-[12px] font-extrabold tracking-wider uppercase ${badgeConfig.className} ${className}`}
      {...props}
    >
      {badgeConfig.icon}
      <span>{children || badgeConfig.text}</span>
    </span>
  );
};
