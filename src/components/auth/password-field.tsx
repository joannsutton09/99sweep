'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';

export interface PasswordFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  showForgotPassword?: boolean;
  forgotPasswordHref?: string;
}

export const PasswordField = React.forwardRef<HTMLInputElement, PasswordFieldProps>(
  (
    {
      label,
      error,
      showForgotPassword = false,
      forgotPasswordHref = '/forgot-password',
      id,
      className = '',
      disabled,
      ...props
    },
    ref,
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputId = id || label.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="flex w-full flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor={inputId}
            className="font-['Inter'] text-[14px] font-semibold text-[var(--text-heading)]"
          >
            {label}
          </label>
          {showForgotPassword && (
            <Link
              href={forgotPasswordHref}
              className="font-['Inter'] text-[13px] font-semibold text-[var(--accent)] hover:underline"
            >
              Forgot Password?
            </Link>
          )}
        </div>
        <div className="relative flex items-center">
          <input
            id={inputId}
            ref={ref}
            type={showPassword ? 'text' : 'password'}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : undefined}
            className={`h-12 w-full rounded-xl border bg-[var(--surface-input)] pr-12 pl-4 font-['Inter'] text-[14px] text-white transition-all duration-150 placeholder:text-[var(--text-muted)] focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
              error
                ? 'border-[var(--danger)] focus:border-[var(--danger)] focus:ring-[var(--danger)]/20'
                : 'border-[var(--border)] focus:border-[var(--primary)] focus:ring-[var(--primary)]/20'
            } ${className}`}
            {...props}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
            className="absolute right-4 text-[var(--text-muted)] transition-colors hover:text-white"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {error && (
          <p id={`${inputId}-error`} className="text-xs font-semibold text-[var(--danger)]">
            {error}
          </p>
        )}
      </div>
    );
  },
);

PasswordField.displayName = 'PasswordField';
