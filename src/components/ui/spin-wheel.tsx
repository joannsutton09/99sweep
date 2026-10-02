'use client';

import React, { useState } from 'react';

export interface SpinWheelProps {
  onSpinComplete?: (prize: string) => void;
  className?: string;
  cooldownHours?: number;
}

const DEFAULT_SEGMENTS = [
  { label: '500 GC', color: '#7C3AED' },
  { label: '1 SC', color: '#F59E0B' },
  { label: '1000 GC', color: '#10B981' },
  { label: '5 SC', color: '#EF4444' },
  { label: '2500 GC', color: '#3B82F6' },
  { label: '10 SC', color: '#F59E0B' },
  { label: 'JACKPOT', color: '#EC4899' },
  { label: '2 SC', color: '#8B5CF6' },
];

export const SpinWheel: React.FC<SpinWheelProps> = ({
  onSpinComplete,
  className = '',
  cooldownHours = 24,
}) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [prize, setPrize] = useState<string | null>(null);
  const [isCooldown, setIsCooldown] = useState(false);

  const spin = () => {
    if (isSpinning || isCooldown) return;

    setIsSpinning(true);
    setPrize(null);

    // Randomize degrees: at least 5 full rotations (1800deg) + random segment
    const randomSegment = Math.floor(Math.random() * DEFAULT_SEGMENTS.length);
    const segmentAngle = 360 / DEFAULT_SEGMENTS.length;
    const targetDegree = 1800 + randomSegment * segmentAngle + segmentAngle / 2;
    const totalRotation = rotation + targetDegree;

    setRotation(totalRotation);

    setTimeout(() => {
      setIsSpinning(false);
      const wonPrize = DEFAULT_SEGMENTS[randomSegment].label;
      setPrize(wonPrize);
      onSpinComplete?.(wonPrize);
      setIsCooldown(true);
    }, 4000);
  };

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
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
            {DEFAULT_SEGMENTS.map((seg, i) => {
              const angle = 360 / DEFAULT_SEGMENTS.length;
              const startAngle = i * angle;
              const endAngle = (i + 1) * angle;

              // SVG arc math
              const startX = 50 + 50 * Math.cos((Math.PI * (startAngle - 90)) / 180);
              const startY = 50 + 50 * Math.sin((Math.PI * (startAngle - 90)) / 180);
              const endX = 50 + 50 * Math.cos((Math.PI * (endAngle - 90)) / 180);
              const endY = 50 + 50 * Math.sin((Math.PI * (endAngle - 90)) / 180);

              const pathData = `M 50 50 L ${startX} ${startY} A 50 50 0 0 1 ${endX} ${endY} Z`;

              return (
                <g key={i}>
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
                    fontSize="4"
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
            {isSpinning ? '...' : isCooldown ? 'WAIT' : 'SPIN'}
          </button>
        </div>
      </div>

      {/* Result Display / Cooldown Status */}
      {prize && (
        <div className="mt-8 animate-bounce rounded-full border border-[var(--tint-green-border)] bg-[var(--tint-green-bg-result)] px-6 py-2 text-center">
          <span className="font-['Outfit'] text-lg font-black text-[var(--success)]">
            🎉 You Won: {prize}!
          </span>
        </div>
      )}

      {isCooldown && !prize && (
        <div className="mt-6 text-center text-xs font-semibold text-[var(--text-muted)]">
          Daily promotional spin used. Come back in {cooldownHours}h!
        </div>
      )}
    </div>
  );
};
