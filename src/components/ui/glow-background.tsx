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
        <div className="absolute top-1/2 left-1/2 h-[500px] w-[500px] -translate-x-[60%] -translate-y-1/2 rounded-full bg-[var(--primary)] opacity-20 blur-[130px]" />
        {/* Gold glow spotlight on right */}
        <div className="absolute top-1/2 left-1/2 h-[450px] w-[450px] -translate-x-[40%] -translate-y-[40%] rounded-full bg-[var(--accent)] opacity-15 blur-[120px]" />
      </div>
    );
  }

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {/* Home Purple Glow */}
      <div className="absolute top-[800px] left-[10%] h-[600px] w-[600px] rounded-full bg-[rgba(124,58,237,0.08)] blur-[140px]" />
      {/* Home Amber Glow */}
      <div className="absolute top-[3500px] right-[5%] h-[500px] w-[500px] rounded-full bg-[rgba(245,158,11,0.06)] blur-[130px]" />
      {/* Footer / CTA purple glow */}
      <div className="absolute bottom-[200px] left-[20%] h-[500px] w-[500px] rounded-full bg-[rgba(124,58,237,0.07)] blur-[150px]" />
    </div>
  );
};
