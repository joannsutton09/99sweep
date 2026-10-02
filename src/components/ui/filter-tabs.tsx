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
      ? 'glass-nav rounded-full p-1.5 flex items-center gap-1.5 overflow-x-auto max-w-full'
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
            className={`rounded-full px-4 py-2 font-['Inter'] text-[13px] font-bold whitespace-nowrap transition-all duration-150 ease-out focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-1 focus-visible:outline-none ${
              isActive
                ? 'shadow-cta-glow bg-[var(--primary)] text-white'
                : 'bg-transparent text-[var(--text-body)] hover:bg-white/[0.05] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};
