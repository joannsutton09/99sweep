'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { executeSpin, getSpinStatus, SPIN_PRIZES, SpinPrize } from '@/lib/spin-engine';
import { track } from '@/lib/analytics';
import { toast } from '@/components/ui/toast-provider';
import { useAuth } from '@/lib/auth-client';

export interface SpinWheelProps {
  onSpinComplete?: (prize: string) => void;
  className?: string;
  cooldownHours?: number;
}

export const SpinWheel: React.FC<SpinWheelProps> = ({ onSpinComplete, className = '' }) => {
  const { user, isLoggedIn } = useAuth();
  const userKey = user?.id || user?.email;
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [prize, setPrize] = useState<SpinPrize | null>(null);
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);
  const [streak, setStreak] = useState<number>(1);

  // Sync with per-player spin engine
  useEffect(() => {
    if (!isLoggedIn || !userKey) {
      setCooldownRemaining(0);
      setPrize(null);
      return;
    }

    const update = () => {
      const status = getSpinStatus(userKey);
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
  }, [isLoggedIn, userKey]);

  const isCooldown = isLoggedIn && cooldownRemaining > 0;

  const spin = () => {
    if (!isLoggedIn || !userKey) {
      toast.info('Please sign in to spin the daily wheel.');
      return;
    }
    if (isSpinning || isCooldown) return;

    setIsSpinning(true);
    setPrize(null);
    track('free_spin_interaction', { action: 'spin_start' });

    const result = executeSpin(userKey);
    if (!result.success || !result.prize) {
      setIsSpinning(false);
      if (result.error) toast.error(result.error);
      return;
    }

    const wonPrize = result.prize;
    const prizeIndex = SPIN_PRIZES.findIndex((p) => p.id === wonPrize.id);
    const segmentAngle = 360 / SPIN_PRIZES.length;
    // Align selected segment's midpoint with the top pointer (0 deg)
    const desiredFinalAngle = (360 - (prizeIndex * segmentAngle + segmentAngle / 2)) % 360;
    const currentMod = rotation % 360;
    const delta = (desiredFinalAngle - currentMod + 360) % 360;
    const totalRotation = rotation + 1800 + delta;

    setRotation(totalRotation);

    setTimeout(() => {
      setIsSpinning(false);
      setPrize(wonPrize);
      if (wonPrize.scAmount === 0 && wonPrize.gcAmount === 0) {
        toast.info('Try Again! Next free spin resets in 24 hours.');
      } else {
        toast.success(`You won ${wonPrize.label} Sweeps Coins!`);
      }
      onSpinComplete?.(wonPrize.label);
      track('free_spin_interaction', { action: 'spin_complete', prize: wonPrize.label });
      const status = getSpinStatus(userKey);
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
      <div className="mb-6 flex items-center gap-2 rounded-full border border-[var(--tint-amber-border-promo)] bg-[var(--tint-amber-bg-promo)] px-5 py-1.5 text-sm font-bold text-[var(--accent)] shadow-[0_0_24px_rgba(255,197,46,0.25)]">
        <span>🔥 Day {streak} Streak</span>
        <span className="text-[var(--text-body)]">• 24h Daily Free Bonus</span>
      </div>

      {/* Outer Glow Disc */}
      <div className="relative flex h-[340px] w-[340px] items-center justify-center rounded-full border-[6px] border-[var(--gold)] bg-[var(--bg-deep)] shadow-[0_0_70px_rgba(255,197,46,0.45),0_0_140px_rgba(124,61,255,0.5)] sm:h-[480px] sm:w-[480px]">
        {/* Gold / purple / magenta halo behind the wheel */}
        <div
          className="pointer-events-none absolute -inset-8 -z-10 rounded-full opacity-60 blur-2xl"
          style={{
            background:
              'conic-gradient(from 0deg, var(--primary), var(--accent-magenta), var(--gold), var(--accent-magenta), var(--primary))',
          }}
          aria-hidden="true"
        />
        {/* Wheel Pointer */}
        <div className="absolute top-2 z-20 h-0 w-0 border-t-[24px] border-r-[14px] border-l-[14px] border-t-[var(--accent)] border-r-transparent border-l-transparent drop-shadow-[0_4px_10px_rgba(255,197,46,0.8)]" />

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

              // Coloured rim arc marks the prize type on each wedge
              const rimR = 48.6;
              const rsX = 50 + rimR * Math.cos((Math.PI * (startAngle - 90)) / 180);
              const rsY = 50 + rimR * Math.sin((Math.PI * (startAngle - 90)) / 180);
              const reX = 50 + rimR * Math.cos((Math.PI * (endAngle - 90)) / 180);
              const reY = 50 + rimR * Math.sin((Math.PI * (endAngle - 90)) / 180);
              const rimPath = `M ${rsX} ${rsY} A ${rimR} ${rimR} 0 0 1 ${reX} ${reY}`;

              return (
                <g key={seg.id}>
                  <path
                    d={pathData}
                    style={{ fill: i % 2 === 0 ? 'var(--wheel-a)' : 'var(--wheel-b)' }}
                    stroke="rgba(255,255,255,0.28)"
                    strokeWidth="0.5"
                  />
                  <path d={rimPath} fill="none" stroke={seg.color} strokeWidth="2.6" />
                  <text
                    x="50"
                    y="22"
                    transform={`rotate(${startAngle + angle / 2}, 50, 50)`}
                    textAnchor="middle"
                    style={{ fill: seg.id === 'p_5' ? 'var(--gold)' : 'var(--text-strong)' }}
                    fontSize={seg.label.length > 3 ? '4.8' : '7.5'}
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
        <div className="absolute z-10 flex h-20 w-20 items-center justify-center rounded-full border-[3px] border-[var(--gold)] bg-[var(--bg-deep)] shadow-[0_0_28px_rgba(255,197,46,0.55)] sm:h-24 sm:w-24">
          <button
            type="button"
            onClick={spin}
            disabled={isSpinning || isCooldown}
            className="bg-gradient-gold shadow-gold-glow flex h-16 w-16 items-center justify-center rounded-full font-['Outfit'] text-xs font-black text-[var(--on-gold)] transition-transform active:scale-95 disabled:opacity-50 sm:h-20 sm:w-20 sm:text-sm"
          >
            {isSpinning ? '...' : isCooldown ? 'COOLDOWN' : 'SPIN'}
          </button>
        </div>
      </div>

      {/* Login Prompt when Logged Out */}
      {!isLoggedIn && (
        <div className="mt-8 flex flex-col items-center gap-3 text-center">
          <p className="font-['Inter'] text-sm font-semibold text-[var(--text-body)]">
            Sign in to your player account to spin the daily wheel and claim rewards.
          </p>
          <Link href="/login" className="royale-btn-gold px-7 py-3 text-base">
            Sign In to Spin
          </Link>
        </div>
      )}

      {/* Result Display */}
      {isLoggedIn && prize && (
        <div className="shadow-green-glow mt-8 rounded-full border-2 border-[var(--success)] bg-[var(--tint-green-bg-result)] px-6 py-3 text-center">
          <span className="font-['Outfit'] text-lg font-black text-[var(--success)]">
            {prize.scAmount === 0 && prize.gcAmount === 0
              ? 'Try Again! Your next free spin resets in 24 hours.'
              : `🎉 You Won ${prize.label} Sweeps Coins! Added to your wallet!`}
          </span>
        </div>
      )}

      {/* Cooldown Counter (after spin completes for this player) */}
      {isLoggedIn && isCooldown && !isSpinning && !prize && (
        <div className="mt-6 flex flex-col items-center gap-1 text-center font-mono text-sm font-bold text-[var(--text-body)]">
          <span>NEXT FREE SPIN IN</span>
          <span className="text-lg font-black text-[var(--accent)]">
            {formatCooldown(cooldownRemaining)}
          </span>
        </div>
      )}
    </div>
  );
};
