import React from 'react';
import { MapPin, Gift, BadgeDollarSign, Sparkles } from 'lucide-react';

const ICONS: Record<string, { icon: React.ReactNode; className: string }> = {
  'legal-states': {
    icon: <MapPin className="h-6 w-6" />,
    className:
      'border-[var(--tint-purple-border)] bg-[var(--tint-purple-bg)] text-[var(--primary-text)] shadow-[0_0_18px_rgba(124,61,255,0.3)]',
  },
  'no-purchase': {
    icon: <Gift className="h-6 w-6" />,
    className:
      'border-[var(--tint-green-border)] bg-[var(--tint-green-bg)] text-[var(--success)] shadow-[0_0_18px_rgba(25,211,154,0.28)]',
  },
  'cash-redemption': {
    icon: <BadgeDollarSign className="h-6 w-6" />,
    className:
      'border-[var(--tint-amber-border)] bg-[var(--tint-amber-bg)] text-[var(--accent)] shadow-[0_0_18px_rgba(255,197,46,0.28)]',
  },
};

/** Decorative accent icon for the sweepstakes highlight cards (styling only). */
export const HighlightIcon: React.FC<{ id: string }> = ({ id }) => {
  const cfg = ICONS[id] ?? {
    icon: <Sparkles className="h-6 w-6" />,
    className:
      'border-[var(--tint-purple-border)] bg-[var(--tint-purple-bg)] text-[var(--primary-text)]',
  };
  return (
    <div
      className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border ${cfg.className}`}
      aria-hidden="true"
    >
      {cfg.icon}
    </div>
  );
};
