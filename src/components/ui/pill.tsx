import React from 'react';

export type PillTint = 'purple' | 'amber' | 'green' | 'magenta' | 'neutral';

export interface PillProps extends React.HTMLAttributes<HTMLDivElement> {
  tint?: PillTint;
  hasDot?: boolean;
  dotColor?: 'green' | 'purple' | 'orange';
  letterSpacing?: string;
  size?: 'sm' | 'md';
}

export const Pill: React.FC<PillProps> = ({
  tint = 'purple',
  hasDot = false,
  dotColor = 'green',
  letterSpacing,
  size = 'md',
  children,
  className = '',
  ...props
}) => {
  const tintClasses = {
    purple:
      'bg-[var(--tint-purple-bg)] border-[var(--tint-purple-border)] text-[var(--tint-purple-text)]',
    amber:
      'bg-[var(--tint-amber-bg)] border-[var(--tint-amber-border)] text-[var(--tint-amber-text)]',
    green:
      'bg-[var(--tint-green-bg)] border-[var(--tint-green-border)] text-[var(--tint-green-text)]',
    magenta:
      'bg-[var(--tint-magenta-bg)] border-[var(--tint-magenta-border)] text-[var(--tint-magenta-text)]',
    neutral: 'bg-white/[0.07] border-[var(--border-strong)] text-[var(--text-heading)]',
  }[tint];

  const dotClasses = {
    green: 'bg-[var(--success)] shadow-[0_0_8px_var(--success)]',
    purple: 'bg-[var(--primary)] shadow-[0_0_8px_var(--primary)]',
    orange: 'bg-[var(--accent)] shadow-[0_0_8px_var(--accent)]',
  }[dotColor];

  const sizeClasses = size === 'sm' ? 'px-3 py-1 text-[12px]' : 'px-4 py-1.5 text-[12px]';

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border font-['Outfit'] font-bold tracking-wider uppercase ${tintClasses} ${sizeClasses} ${className}`}
      style={letterSpacing ? { letterSpacing } : undefined}
      {...props}
    >
      {hasDot && (
        <span className="relative flex h-2 w-2">
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${dotClasses}`}
          />
          <span className={`relative inline-flex h-2 w-2 rounded-full ${dotClasses}`} />
        </span>
      )}
      <span>{children}</span>
    </div>
  );
};
