'use client';

import React, { useState, useEffect } from 'react';
import { executeSpin, getSpinStatus, SPIN_PRIZES, SpinPrize } from '@/lib/spin-engine';
import { track } from '@/lib/analytics';

export interface SpinWheelProps {
  onSpinComplete?: (prize: string) => void;
  className?: string;
  cooldownHours?: number;
}

export const SpinWheel: React.FC<SpinWheelProps> = ({
  onSpinComplete,
  className = '',
}) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [prize, setPrize] = useState<SpinPrize | null>(null);
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);
  const [streak, setStreak] = useState<number>(1);

  // Sync with spin engine
  useEffect(() => {
    const update = () => {
      const status = getSpinStatus();
      setCooldownRemaining(status.cooldownSecondsRemaining);
      setStreak(status.currentStreak);
    };

    update();
    const interval = setInterval(update, 1000);
    window.addEventListener('99s_spin_updated', update);
    return () => {
      clearInterval(interval);
      window.removeEventListener('99s_spin_updated', update);
    };
  }, []);

  const isCooldown = cooldownRemaining > 0;

  const spin = () => {
    if (isSpinning || isCooldown) return;

    setIsSpinning(true);
    setPrize(null);
    track('free_spin_interaction', { action: 'spin_start' });

    const result = executeSpin();
    if (!result.success || !result.prize) {
      setIsSpinning(false);
      return;
    }

    const wonPrize = result.prize;
    const prizeIndex = SPIN_PRIZES.findIndex((p) => p.id === wonPrize.id);
    const segmentAngle = 360 / SPIN_PRIZES.length;
    // Calculate rotation to land pointer on selected segment
    const targetDegree = 1800 + prizeIndex * segmentAngle + segmentAngle / 2;
    const totalRotation = rotation + targetDegree;

    setRotation(totalRotation);

    setTimeout(() => {
      setIsSpinning(false);
      setPrize(wonPrize);
      onSpinComplete?.(wonPrize.label);
      track('free_spin_interaction', { action: 'spin_complete', prize: wonPrize.label });
      const status = getSpinStatus();
      setCooldownRemaining(status.cooldownSecondsRemaining);
      setStreak(status.currentStreak);
    }, 4000);
  };

  const formatCooldown = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs}h ${mins}m ${secs}s`;
  };

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      {/* Streak Badge */}
      <div className="mb-4 flex items-center gap-2 rounded-full border border-[var(--tint-amber-border)] bg-[var(--tint-amber-bg)] px-4 py-1 text-xs font-bold text-[var(--accent)]">
        <span>🔥 Day {streak} Streak</span>
        <span className="text-[var(--text-muted)]">• 24h Daily Free Bonus</span>
      </div>

      {/* Outer Glow Disc */}
      <div className="relative flex h-[340px] w-[340px] items-center justify-center rounded-full border-4 border-[var(--primary)] bg-[#0D0D18] shadow-[0_0_60px_rgba(124,58,237,0.35)] sm:h-[480px] sm:w-[480px]">
        {/* Wheel Pointer */}
        <div className="absolute top-2 z-20 h-0 w-0 border-t-[24px] border-r-[14px] border-l-[14px] border-t-[var(--accent)] border-r-transparent border-l-transparent drop-shadow-[0_4px_8px_rgba(245,158,11,0.5)]" />

        {/* Rotating Wheel Canvas / SVG */}
        <div
          className="relative h-[90%] w-[90%] overflow-hidden rounded-full transition-transform duration-[4000ms] ease-[cubic-bezier(0.15,0.9,0.2,1)]"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          <svg viewBox="0 0 100 100" className="h-full w-full">
            {SPIN_PRIZES.map((seg, i) => {
              const angle = 360 / SPIN_PRIZES.length;
              const startAngle = i * angle;
              const endAngle = (i + 1) * angle;

              const startX = 50 + 50 * Math.cos((Math.PI * (startAngle - 90)) / 180);
              const startY = 50 + 50 * Math.sin((Math.PI * (startAngle - 90)) / 180);
              const endX = 50 + 50 * Math.cos((Math.PI * (endAngle - 90)) / 180);
              const endY = 50 + 50 * Math.sin((Math.PI * (endAngle - 90)) / 180);

              const pathData = `M 50 50 L ${startX} ${startY} A 50 50 0 0 1 ${endX} ${endY} Z`;

              return (
                <g key={seg.id}>
                  <path
                    d={pathData}
                    fill={i % 2 === 0 ? '#161628' : '#1F1F38'}
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="0.5"
                  />
                  <text
                    x="50"
                    y="18"
                    transform={`rotate(${startAngle + angle / 2}, 50, 50)`}
                    textAnchor="middle"
                    fill={seg.color}
                    fontSize="3.8"
                    fontWeight="bold"
                    fontFamily="var(--font-outfit)"
                  >
                    {seg.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Center Spin Hub */}
        <div className="absolute z-10 flex h-20 w-20 items-center justify-center rounded-full border-2 border-[var(--primary)] bg-[#101020] shadow-[0_0_24px_rgba(124,58,237,0.5)] sm:h-24 sm:w-24">
          <button
            type="button"
            onClick={spin}
            disabled={isSpinning || isCooldown}
            className="bg-gradient-brand shadow-cta-glow flex h-16 w-16 items-center justify-center rounded-full font-['Outfit'] text-xs font-black text-white transition-transform active:scale-95 disabled:opacity-50 sm:h-20 sm:w-20 sm:text-sm"
          >
            {isSpinning ? '...' : isCooldown ? 'COOLDOWN' : 'SPIN'}
          </button>
        </div>
      </div>

      {/* Result Display */}
      {prize && (
        <div className="mt-8 animate-bounce rounded-full border border-[var(--tint-green-border)] bg-[var(--tint-green-bg-result)] px-6 py-2.5 text-center">
          <span className="font-['Outfit'] text-lg font-black text-[var(--success)]">
            🎉 You Won: {prize.label}! Added to your wallet!
          </span>
        </div>
      )}

      {/* Cooldown Counter */}
      {isCooldown && !prize && (
        <div className="mt-6 flex flex-col items-center gap-1 text-center font-mono text-xs font-bold text-[var(--text-muted)]">
          <span>NEXT FREE SPIN IN</span>
          <span className="text-sm font-black text-[var(--accent)]">
            {formatCooldown(cooldownRemaining)}
          </span>
        </div>
      )}
    </div>
  );
};
