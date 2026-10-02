'use client';

import React from 'react';

export interface DateFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  id?: string;
  className?: string;
  disabled?: boolean;
}

export const DateField: React.FC<DateFieldProps> = ({
  label,
  value,
  onChange,
  error,
  id,
  className = '',
  disabled,
}) => {
  const inputId = id || 'date-of-birth';

  // Format input as MM / DD / YYYY
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const clean = e.target.value.replace(/\D/g, '').slice(0, 8);
    let formatted = '';

    if (clean.length > 0) {
      formatted = clean.slice(0, 2);
    }
    if (clean.length >= 3) {
      formatted += ' / ' + clean.slice(2, 4);
    }
    if (clean.length >= 5) {
      formatted += ' / ' + clean.slice(4, 8);
    }

    onChange(formatted);
  };

  return (
    <div className={`flex w-full flex-col gap-1.5 ${className}`}>
      <label
        htmlFor={inputId}
        className="font-['Inter'] text-[14px] font-semibold text-[var(--text-heading)]"
      >
        {label}
      </label>
      <input
        id={inputId}
        type="text"
        disabled={disabled}
        value={value}
        onChange={handleInputChange}
        placeholder="MM / DD / YYYY"
        maxLength={14}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={`h-12 w-full rounded-xl border bg-[var(--surface-input)] px-4 font-['Inter'] text-[14px] text-white transition-all duration-150 placeholder:text-[var(--text-muted)] focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
          error
            ? 'border-[var(--danger)] focus:border-[var(--danger)] focus:ring-[var(--danger)]/20'
            : 'border-[var(--border)] focus:border-[var(--primary)] focus:ring-[var(--primary)]/20'
        }`}
      />
      {error && (
        <p id={`${inputId}-error`} className="text-xs font-semibold text-[var(--danger)]">
          {error}
        </p>
      )}
    </div>
  );
};
