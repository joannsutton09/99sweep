import React from 'react';

export type CardRadius = 16 | 20 | 24 | 32;

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  radius?: CardRadius;
  borderStrong?: boolean;
  isSolid?: boolean;
  hoverable?: boolean;
  as?: React.ElementType;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  radius = 24,
  borderStrong = false,
  isSolid = false,
  hoverable = false,
  as: Component = 'div',
  className = '',
  children,
  ...props
}) => {
  const radiusClasses = {
    16: 'rounded-[16px]',
    20: 'rounded-[20px]',
    24: 'rounded-[24px]',
    32: 'rounded-[32px]',
  }[radius];

  const borderClass = borderStrong ? 'border-[var(--border-strong)]' : 'border-[var(--border)]';

  const bgClass = isSolid ? 'bg-[#12121E]' : 'bg-[var(--surface)] backdrop-blur-md';

  const hoverClasses = hoverable
    ? 'transition-all duration-200 ease-out hover:border-[var(--border-strong)] hover:-translate-y-1 hover:shadow-xl'
    : '';

  return (
    <Component
      className={`border ${radiusClasses} ${bgClass} ${borderClass} ${hoverClasses} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
};
