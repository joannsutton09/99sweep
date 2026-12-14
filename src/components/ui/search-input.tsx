import React from 'react';
import { Search, X } from 'lucide-react';

export interface SearchInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'onChange'
> {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  placeholder?: string;
  className?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  onClear,
  placeholder = 'Search game titles...',
  className = '',
  ...props
}) => {
  return (
    <div
      className={`relative flex items-center rounded-full border-2 border-[var(--border-input)] bg-[var(--bg-input)] px-4 py-2 transition-all duration-150 focus-within:border-[var(--primary)] focus-within:ring-2 focus-within:ring-[var(--primary)]/30 ${className}`}
    >
      <Search className="mr-2.5 h-4 w-4 shrink-0 text-[var(--text-body)]" aria-hidden="true" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-h-[44px] w-full bg-transparent font-['Inter'] text-[15px] text-[var(--text-heading)] placeholder:text-[var(--text-muted)] focus:outline-none"
        {...props}
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange('');
            onClear?.();
          }}
          className="ml-2 rounded-full p-0.5 text-[var(--text-muted)] hover:text-white focus:outline-none"
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};
