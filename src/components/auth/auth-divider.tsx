import React from 'react';

export interface AuthDividerProps {
  label?: string;
  className?: string;
}

export const AuthDivider: React.FC<AuthDividerProps> = ({
  label = 'or continue with',
  className = '',
}) => {
  return (
    <div className={`relative my-6 flex items-center justify-center ${className}`}>
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-[var(--border)]" />
      </div>
      <div className="relative bg-[#111122] px-3">
        <span className="font-['Inter'] text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase sm:text-[12px]">
          {label}
        </span>
      </div>
    </div>
  );
};
