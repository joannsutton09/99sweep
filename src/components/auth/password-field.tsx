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
            className="font-['Inter'] text-[15px] font-bold text-[var(--text-heading)]"
          >
            {label}
          </label>
          {showForgotPassword && (
            <Link
              href={forgotPasswordHref}
              className="font-['Inter'] text-[14px] font-bold text-[var(--accent)] hover:underline"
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
            className={`h-[52px] w-full rounded-xl border-2 bg-[var(--bg-input)] pr-12 pl-4 font-['Inter'] text-[16px] text-white shadow-inner transition-all duration-150 placeholder:text-[var(--text-muted)] focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
              error
                ? 'border-[var(--danger)] focus:border-[var(--danger)] focus:ring-4 focus:ring-[var(--danger)]/30'
                : 'border-[var(--border-input)] hover:border-[var(--primary-text)]/60 focus:border-[var(--primary-hover)] focus:shadow-[0_0_24px_rgba(124,61,255,0.4)] focus:ring-4 focus:ring-[var(--primary)]/35'
            } ${className}`}
            {...props}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
            className="absolute right-4 text-[var(--text-body)] transition-colors hover:text-white"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {error && (
          <p id={`${inputId}-error`} className="text-sm font-semibold text-[var(--danger-text)]">
            {error}
          </p>
        )}
      </div>
    );
  },
);

PasswordField.displayName = 'PasswordField';
