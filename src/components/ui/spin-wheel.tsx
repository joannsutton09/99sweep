'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { executeSpin, getSpinStatus, SPIN_PRIZES, SpinPrize } from '@/lib/spin-engine';
import { track } from '@/lib/analytics';
import { useAuth } from '@/lib/auth-client';

export interface SpinWheelProps {
  onSpinComplete?: (prize: string) => void;
  className?: string;
  cooldownHours?: number;
}

export const SpinWheel: React.FC<SpinWheelProps> = ({ onSpinComplete, className = '' }) => {
  const { user, isLoggedIn, isSupabaseEnabled } = useAuth();
  const isStaffOrAdmin = user?.role === 'admin' || user?.role === 'staff';
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [prize, setPrize] = useState<SpinPrize | null>(null);
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);
  const [streak, setStreak] = useState<number>(1);
  const [guestPrompt, setGuestPrompt] = useState(false);
  const resultRef = useRef<HTMLDivElement | null>(null);

  // Sync with spin engine or server /api/spin
  useEffect(() => {
    if (isSupabaseEnabled && isLoggedIn) {
      fetch('/api/spin')
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { cooldownSecondsRemaining?: number; currentStreak?: number } | null) => {
          if (data) {
            setCooldownRemaining(data.cooldownSecondsRemaining ?? 0);
            setStreak(data.currentStreak ?? 1);
          }
        })
        .catch(() => {});
    }

    const update = () => {
      if (isSupabaseEnabled && isLoggedIn) {
        setCooldownRemaining((prev) => Math.max(0, prev - 1));
        return;
      }
      const status = getSpinStatus();
      setCooldownRemaining(status.cooldownSecondsRemaining);
      setStreak(status.currentStreak);
    };

    if (!isSupabaseEnabled || !isLoggedIn) {
      update();
    }
    const interval = setInterval(update, 1000);
    window.addEventListener('99s_spin_updated', update);
    return () => {
      clearInterval(interval);
      window.removeEventListener('99s_spin_updated', update);
    };
  }, [isSupabaseEnabled, isLoggedIn]);

  const isCooldown = cooldownRemaining > 0;

  const spin = async () => {
    if (!isLoggedIn) {
      setGuestPrompt(true);
      return;
    }
    if (isStaffOrAdmin || isSpinning || isCooldown) return;

    setGuestPrompt(false);
    setIsSpinning(true);
    setPrize(null);
    track('free_spin_interaction', { action: 'spin_start' });

    let wonPrize: SpinPrize | undefined;
    if (isSupabaseEnabled) {
      const res = await fetch('/api/spin', { method: 'POST' })
        .then((r) => r.json().catch(() => null))
        .catch(() => null);
      if (!res?.success || !res.prize) {
        setIsSpinning(false);
        return;
      }
      wonPrize = res.prize as SpinPrize;
    } else {
      const result = executeSpin();
      if (!result.success || !result.prize) {
        setIsSpinning(false);
        return;
      }
      wonPrize = result.prize;
    }

    const prizeIndex = SPIN_PRIZES.findIndex((p) => p.id === wonPrize.id);
    const segmentAngle = 360 / SPIN_PRIZES.length;
    const centerAngle = prizeIndex * segmentAngle + segmentAngle / 2;
    const targetMod = (360 - centerAngle) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    const totalRotation = rotation + 1800 + delta;

    setRotation(totalRotation);

    setTimeout(() => {
      setIsSpinning(false);
      setPrize(wonPrize!);
      onSpinComplete?.(wonPrize!.label);
      track('free_spin_interaction', { action: 'spin_complete', prize: wonPrize!.label });
      if (isSupabaseEnabled) {
        setCooldownRemaining(24 * 3600);
      } else {
        const status = getSpinStatus();
        setCooldownRemaining(status.cooldownSecondsRemaining);
        setStreak(status.currentStreak);
      }
      requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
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
                    y="18"
                    transform={`rotate(${startAngle + angle / 2}, 50, 50)`}
                    textAnchor="middle"
                    style={{ fill: seg.id === 'fp5' ? 'var(--gold)' : 'var(--text-strong)' }}
                    fontSize="3.9"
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
            onClick={() => void spin()}
            disabled={isStaffOrAdmin || isSpinning || (isLoggedIn && isCooldown)}
            className="bg-gradient-gold shadow-gold-glow flex h-16 w-16 items-center justify-center rounded-full font-['Outfit'] text-xs font-black text-[var(--on-gold)] transition-transform active:scale-95 disabled:opacity-50 sm:h-20 sm:w-20 sm:text-sm"
          >
            {isStaffOrAdmin
              ? 'ADMIN'
              : !isLoggedIn
                ? 'LOGIN'
                : isSpinning
                  ? '...'
                  : isCooldown
                    ? 'COOLDOWN'
                    : 'SPIN'}
          </button>
        </div>
      </div>

      {isStaffOrAdmin && (
        <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-center text-sm text-[var(--text-body)]">
          Staff/Admin accounts cannot spin the player wheel.{' '}
          <Link href="/admin" className="font-bold text-[var(--accent)] underline">
            Go to Admin Console
          </Link>
        </div>
      )}

      {!isLoggedIn && (
        <div
          className={`mt-6 rounded-2xl border px-5 py-3 text-center text-sm ${
            guestPrompt
              ? 'border-[var(--accent)]/60 bg-[var(--accent)]/10 text-white'
              : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-body)]'
          }`}
        >
          <span>Sign in or create a free account to spin the daily wheel. </span>
          <Link href="/login?next=/free-spin" className="font-bold text-[var(--accent)] underline">
            Sign In to Spin
          </Link>
        </div>
      )}

      {/* Result Display */}
      {prize && (
        <div
          ref={resultRef}
          className={`mt-8 rounded-full border-2 px-6 py-3 text-center ${
            prize.scAmount > 0 || prize.gcAmount > 0
              ? 'shadow-green-glow border-[var(--success)] bg-[var(--tint-green-bg-result)]'
              : 'border-[var(--border)] bg-[var(--surface)]'
          }`}
        >
          <span
            className={`font-['Outfit'] text-lg font-black ${
              prize.scAmount > 0 || prize.gcAmount > 0 ? 'text-[var(--success)]' : 'text-white'
            }`}
          >
            {prize.scAmount > 0 || prize.gcAmount > 0
              ? `🎉 You Won: ${prize.label}! Added to your wallet!`
              : '🔄 Try Again! Better luck on your next spin.'}
          </span>
        </div>
      )}

      {/* Cooldown Counter (Always visible during 24h cooldown; button auto-reactivates at 0) */}
      {isLoggedIn && isCooldown && (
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
