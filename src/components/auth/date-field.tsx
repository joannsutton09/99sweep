'use client';

import React from 'react';
import { validateDobString } from '@/lib/auth-schemas';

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

  const digitsCount = value.replace(/\D/g, '').length;
  const liveCheck = digitsCount === 8 ? validateDobString(value) : null;
  const displayError = error || (liveCheck && !liveCheck.ok ? liveCheck.error : undefined);

  return (
    <div className={`flex w-full flex-col gap-1.5 ${className}`}>
      <label
        htmlFor={inputId}
        className="font-['Inter'] text-[15px] font-bold text-[var(--text-heading)]"
      >
        {label}
      </label>
      <input
        id={inputId}
        type="text"
        inputMode="numeric"
        disabled={disabled}
        value={value}
        onChange={handleInputChange}
        placeholder="MM / DD / YYYY"
        maxLength={14}
        aria-invalid={!!displayError}
        aria-describedby={displayError ? `${inputId}-error` : undefined}
        className={`h-[52px] w-full rounded-xl border-2 bg-[var(--bg-input)] px-4 font-['Inter'] text-[16px] text-white shadow-inner transition-all duration-150 placeholder:text-[var(--text-muted)] focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
          displayError
            ? 'border-[var(--danger)] focus:border-[var(--danger)] focus:ring-4 focus:ring-[var(--danger)]/30'
            : 'border-[var(--border-input)] hover:border-[var(--primary-text)]/60 focus:border-[var(--primary-hover)] focus:shadow-[0_0_24px_rgba(124,61,255,0.4)] focus:ring-4 focus:ring-[var(--primary)]/35'
        }`}
      />
      {displayError ? (
        <p id={`${inputId}-error`} className="text-sm font-semibold text-[var(--danger-text)]">
          {displayError}
        </p>
      ) : liveCheck?.ok ? (
        <p className="text-xs font-semibold text-[var(--success)]">✓ Age verified (18+)</p>
      ) : null}
    </div>
  );
};
