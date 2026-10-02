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
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:outline-none ${
            checked
              ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
              : 'border-[var(--border-strong)] bg-[var(--surface-input)] hover:border-white/40'
          } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
        >
          {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
        </button>
        <span className="font-['Inter'] text-[13px] leading-snug text-[var(--text-body)]">
          {label}
        </span>
      </label>
      {error && <p className="pl-8 text-xs font-semibold text-[var(--danger)]">{error}</p>}
    </div>
  );
};
