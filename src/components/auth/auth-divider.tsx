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
        <div className="w-full border-t border-[var(--border-strong)]" />
      </div>
      <div className="relative rounded-full bg-[var(--bg-card-solid)] px-3">
        <span className="font-['Inter'] text-[12px] font-semibold tracking-wider text-[var(--text-body)] uppercase sm:text-[12px]">
          {label}
        </span>
      </div>
    </div>
  );
};
