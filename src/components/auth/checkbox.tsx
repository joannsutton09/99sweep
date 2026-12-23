import React from 'react';
import { Check } from 'lucide-react';

export interface CheckboxProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: React.ReactNode;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({
  id = 'agree-terms',
  checked,
  onChange,
  label,
  error,
  disabled = false,
  className = '',
}) => {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 select-none">
        <button
          type="button"
          role="checkbox"
          id={id}
          aria-checked={checked}
          disabled={disabled}
          onClick={() => onChange(!checked)}
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border-2 transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--gold)] focus-visible:outline-none ${
            checked
              ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
              : error
                ? 'border-[var(--danger)] bg-[var(--bg-input)]'
                : 'border-[var(--text-muted)] bg-[var(--bg-input)] hover:border-[var(--primary-text)]'
          } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
        >
          {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
        </button>
        <span className="font-['Inter'] text-[14px] leading-snug text-[var(--text-body)]">
          {label}
        </span>
      </label>
      {error && <p className="pl-9 text-sm font-semibold text-[var(--danger-text)]">{error}</p>}
    </div>
  );
};
