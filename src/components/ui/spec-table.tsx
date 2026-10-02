import React from 'react';

export interface SpecRow {
  label: string;
  value: string;
}

export interface SpecTableProps {
  specs: SpecRow[];
  title?: string;
  className?: string;
}

export const SpecTable: React.FC<SpecTableProps> = ({
  specs,
  title = 'Technical Specifications',
  className = '',
}) => {
  return (
    <div
      className={`w-full overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 ${className}`}
    >
      {title && (
        <h3 className="mb-6 font-['Outfit'] text-[20px] font-extrabold text-[var(--text-heading)]">
          {title}
        </h3>
      )}
      <div className="flex flex-col divide-y divide-[var(--border)]">
        {specs.map((row, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between py-3.5 text-sm sm:text-[15px]"
          >
            <span className="font-['Inter'] text-[var(--text-body)]">{row.label}</span>
            <span className="font-['Outfit'] font-bold text-[var(--text-strong)]">{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
