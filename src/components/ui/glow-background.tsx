import React from 'react';

export interface GlowBackgroundProps {
  variant?: 'home' | 'auth' | 'subtle';
  className?: string;
}

export const GlowBackground: React.FC<GlowBackgroundProps> = ({
  variant = 'home',
  className = '',
}) => {
  if (variant === 'auth') {
    return (
      <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
        {/* Purple glow spotlight on left/center */}
        <div className="absolute top-1/2 left-1/2 h-[560px] w-[560px] -translate-x-[60%] -translate-y-1/2 rounded-full bg-[var(--primary)] opacity-40 blur-[130px]" />
        {/* Gold glow spotlight on right */}
        <div className="absolute top-1/2 left-1/2 h-[480px] w-[480px] -translate-x-[40%] -translate-y-[40%] rounded-full bg-[var(--accent-magenta)] opacity-30 blur-[120px]" />
      </div>
    );
  }

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {/* Hero purple spotlight (behind headline) */}
      <div className="absolute -top-[80px] -left-[8%] h-[640px] w-[640px] rounded-full bg-[var(--primary)] opacity-35 blur-[150px]" />
      {/* Hero magenta glow (behind the prize cards) */}
      <div className="absolute top-[40px] right-[2%] h-[560px] w-[560px] rounded-full bg-[var(--accent-magenta)] opacity-25 blur-[150px]" />
      {/* Mid-page purple glow */}
      <div className="absolute top-[1100px] left-[8%] h-[620px] w-[620px] rounded-full bg-[var(--primary)] opacity-20 blur-[150px]" />
      {/* Gold glow behind trust / prizes sections */}
      <div className="absolute top-[3300px] right-[4%] h-[520px] w-[520px] rounded-full bg-[var(--gold)] opacity-[0.1] blur-[140px]" />
      {/* Footer / CTA magenta glow */}
      <div className="absolute bottom-[160px] left-[18%] h-[520px] w-[520px] rounded-full bg-[var(--accent-magenta)] opacity-20 blur-[150px]" />
    </div>
  );
};
