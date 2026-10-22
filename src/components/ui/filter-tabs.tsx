import React from 'react';

export interface FilterTabItem {
  id: string;
  label: string;
}

export interface FilterTabsProps {
  tabs: (string | FilterTabItem)[];
  activeTab: string;
  onChange: (tabId: string) => void;
  variant?: 'segmented' | 'pills';
  className?: string;
}

export const FilterTabs: React.FC<FilterTabsProps> = ({
  tabs,
  activeTab,
  onChange,
  variant = 'segmented',
  className = '',
}) => {
  const normalizedTabs = tabs.map((tab) =>
    typeof tab === 'string' ? { id: tab.toLowerCase(), label: tab } : tab,
  );

  const containerClasses =
    variant === 'segmented'
      ? 'glass-nav rounded-full p-2 flex items-center gap-1.5 overflow-x-auto max-w-full'
      : 'flex items-center gap-2 overflow-x-auto max-w-full py-1';

  return (
    <div className={`${containerClasses} ${className}`} role="tablist">
      {normalizedTabs.map((tab) => {
        const isActive = activeTab.toLowerCase() === tab.id.toLowerCase();
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`min-h-[40px] rounded-full border px-5 py-2 font-['Inter'] text-[14px] font-bold whitespace-nowrap transition-all duration-150 ease-out focus-visible:ring-2 focus-visible:ring-[var(--gold)] focus-visible:ring-offset-1 focus-visible:outline-none ${
              isActive
                ? 'shadow-cta-glow bg-gradient-cta border-white/20 text-white'
                : 'border-[var(--tint-purple-border-badge)] bg-[var(--surface-raised)] text-[var(--text-heading)] hover:-translate-y-0.5 hover:border-[var(--primary-hover)] hover:bg-[var(--tint-purple-bg-badge)] hover:text-white hover:shadow-[0_0_18px_rgba(124,61,255,0.5)]'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};
