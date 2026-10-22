import React from 'react';

export interface StatItem {
  id: string;
  color: 'purple' | 'green' | 'orange' | 'white' | string;
  value: string;
  label: string;
}

export interface StatsTickerProps {
  stats: StatItem[];
  className?: string;
}

export const StatsTicker: React.FC<StatsTickerProps> = ({ stats, className = '' }) => {
  const getDotStyle = (color: string) => {
    switch (color) {
      case 'purple':
        return 'bg-[var(--primary-hover)] shadow-[0_0_10px_var(--primary-hover)]';
      case 'green':
        return 'bg-[var(--success)] shadow-[0_0_10px_var(--success)]';
      case 'orange':
        return 'bg-[var(--accent)] shadow-[0_0_8px_var(--accent)]';
      default:
        return 'bg-white shadow-[0_0_8px_white]';
    }
  };

  return (
    <div
      className={`glass-nav shadow-card mx-auto w-full max-w-[1140px] rounded-full px-6 py-4 ${className}`}
      role="region"
      aria-label="Platform Statistics"
    >
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:divide-x md:divide-[var(--border-strong)]">
        {stats.map((stat, idx) => (
          <div key={stat.id} className={`flex items-center gap-3.5 ${idx !== 0 ? 'md:pl-6' : ''}`}>
            <span className={`h-2.5 w-2.5 rounded-full ${getDotStyle(stat.color)}`} />
            <div className="flex flex-col">
              <span className="font-['Outfit'] text-[22px] leading-tight font-black text-[var(--text-strong)] sm:text-[26px]">
                {stat.value}
              </span>
              <span className="font-['Inter'] text-[12px] font-semibold tracking-wider text-[var(--text-body)] uppercase">
                {stat.label}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
