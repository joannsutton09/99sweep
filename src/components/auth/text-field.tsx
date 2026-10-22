import React from 'react';

export interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
}

export const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, error, helperText, id, className = '', disabled, ...props }, ref) => {
    const inputId = id || label.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="flex w-full flex-col gap-1.5">
        <label
          htmlFor={inputId}
          className="font-['Inter'] text-[15px] font-bold text-[var(--text-heading)]"
        >
          {label}
        </label>
        <div className="relative">
          <input
            id={inputId}
            ref={ref}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
            }
            className={`h-[52px] w-full rounded-xl border-2 bg-[var(--bg-input)] px-4 font-['Inter'] text-[16px] text-white shadow-inner transition-all duration-150 placeholder:text-[var(--text-muted)] focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
              error
                ? 'border-[var(--danger)] focus:border-[var(--danger)] focus:ring-4 focus:ring-[var(--danger)]/30'
                : 'border-[var(--border-input)] hover:border-[var(--primary-text)]/60 focus:border-[var(--primary-hover)] focus:shadow-[0_0_24px_rgba(124,61,255,0.4)] focus:ring-4 focus:ring-[var(--primary)]/35'
            } ${className}`}
            {...props}
          />
        </div>
        {error && (
          <p id={`${inputId}-error`} className="text-sm font-semibold text-[var(--danger-text)]">
            {error}
          </p>
        )}
        {!error && helperText && (
          <p id={`${inputId}-helper`} className="text-sm text-[var(--text-muted)]">
            {helperText}
          </p>
        )}
      </div>
    );
  },
);

TextField.displayName = 'TextField';
