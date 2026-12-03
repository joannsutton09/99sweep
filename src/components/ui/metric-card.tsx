import React from 'react';
import { Percent, Zap, Infinity as InfinityIcon, Headphones } from 'lucide-react';
import { GlassCard } from './glass-card';

export interface MetricCardProps {
  value: string;
  label: string;
  icon?: 'percent' | 'zap' | 'infinity' | 'headset' | string;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  value,
  label,
  icon = 'percent',
  className = '',
}) => {
  const renderIcon = () => {
    switch (icon) {
      case 'percent':
        return <Percent className="h-5 w-5 text-[var(--success)]" />;
      case 'zap':
        return <Zap className="h-5 w-5 text-[var(--accent)]" />;
      case 'infinity':
        return <InfinityIcon className="h-5 w-5 text-[var(--primary-text)]" />;
      case 'headset':
        return <Headphones className="h-5 w-5 text-[var(--accent-magenta)]" />;
      default:
        return <Percent className="h-5 w-5 text-[var(--success)]" />;
    }
  };

  return (
    <GlassCard
      radius={24}
      hoverable
      className={`flex min-h-[140px] flex-col justify-center p-6 ${className}`}
    >
      <div className="flex items-center justify-between">
        <span className="font-['Outfit'] text-[28px] font-black text-[var(--accent)] sm:text-[32px]">
          {value}
        </span>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-white/[0.06]">
          {renderIcon()}
        </div>
      </div>
      <span className="mt-2 font-['Inter'] text-[13px] font-semibold tracking-wider text-[var(--text-body)] uppercase">
        {label}
      </span>
    </GlassCard>
  );
};
