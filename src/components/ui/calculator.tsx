'use client';

import React, { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { GlassCard } from './glass-card';

export interface CalculatorProps {
  initialPlayers?: number;
  avgMonthlyCommissionPerPlayer?: number;
  className?: string;
}

export const Calculator: React.FC<CalculatorProps> = ({
  initialPlayers = 100,
  avgMonthlyCommissionPerPlayer = 12.5, // 100 players -> $1,250.00 per month
  className = '',
}) => {
  const [players, setPlayers] = useState(initialPlayers);

  const increment = () => setPlayers((prev) => Math.min(prev + 10, 5000));
  const decrement = () => setPlayers((prev) => Math.max(prev - 10, 10));

  const estimatedEarnings = players * avgMonthlyCommissionPerPlayer;

  const formattedEarnings = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(estimatedEarnings);

  return (
    <GlassCard radius={24} className={`flex flex-col p-8 sm:p-10 ${className}`}>
      <h3 className="font-['Outfit'] text-[24px] font-black text-[var(--text-heading)]">
        Commission Calculator
      </h3>
      <p className="mt-1 font-['Inter'] text-[15px] text-[var(--text-body)]">
        Estimate your passive monthly income based on target referrals.
      </p>

      {/* Input Display Box */}
      <div className="mt-6 rounded-xl border-2 border-[var(--border-input)] bg-[var(--bg-input)] p-5">
        <span className="font-['Inter'] text-[12px] font-bold tracking-wider text-[var(--text-body)] uppercase">
          IF YOU REFER:
        </span>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-['Outfit'] text-2xl font-black text-[var(--text-strong)] sm:text-3xl">
            {players.toLocaleString()} Active Players
          </span>
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={increment}
              className="flex h-6 w-6 items-center justify-center rounded bg-white/15 text-white transition-colors hover:bg-[var(--primary)]"
              aria-label="Increase player count"
            >
              <ChevronUp className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={decrement}
              className="flex h-6 w-6 items-center justify-center rounded bg-white/15 text-white transition-colors hover:bg-[var(--primary)]"
              aria-label="Decrease player count"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>
        </div>
        {/* Slider control */}
        <input
          type="range"
          min={10}
          max={1000}
          step={10}
          value={players}
          onChange={(e) => setPlayers(Number(e.target.value))}
          className="mt-4 w-full accent-[var(--gold)]"
          aria-label="Player count slider"
        />
      </div>

      {/* Result Box */}
      <div className="mt-5 rounded-xl border-2 border-[var(--tint-amber-border-promo)] bg-[var(--tint-amber-bg-promo)] p-6 text-center shadow-[0_0_36px_rgba(255,197,46,0.2)]">
        <span className="font-['Inter'] text-[12px] font-bold tracking-wider text-[var(--accent)] uppercase">
          ESTIMATED MONTHLY COMMISSION:
        </span>
        <div className="text-gradient-gold mt-2 font-['Outfit'] text-4xl font-black sm:text-5xl">
          {formattedEarnings}{' '}
          <span className="text-lg font-medium text-[var(--text-body)] [-webkit-text-fill-color:currentColor]">
            / month
          </span>
        </div>
        <p className="mt-2 font-['Inter'] text-[13px] text-[var(--text-body)]">
          * Assumes average play volume. Earnings are completely uncapped.
        </p>
      </div>
    </GlassCard>
  );
};
