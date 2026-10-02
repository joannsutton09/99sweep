import React from 'react';
import Link from 'next/link';
import { ArrowRight, Loader2 } from 'lucide-react';

export type ButtonVariant =
  | 'primary-gradient'
  | 'primary-solid'
  | 'secondary-outline'
  | 'ghost'
  | 'success-green'
  | 'white'
  | 'card-play'
  | 'pill-link';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  href?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary-gradient',
      size = 'md',
      isLoading = false,
      disabled = false,
      href,
      leftIcon,
      rightIcon,
      children,
      className = '',
      ...props
    },
    ref,
  ) => {
    // Base styles with WCAG focus ring and hover transitions
    const baseClasses =
      'inline-flex items-center justify-center font-bold tracking-tight rounded-full transition-all duration-150 ease-out select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100';

    // Sizes
    const sizeClasses = {
      sm: 'text-[13px] px-4 py-2 gap-1.5',
      md: 'text-[14px] px-6 py-2.5 gap-2',
      lg: 'text-[16px] px-8 py-3.5 gap-2.5',
    }[size];

    // Variants mapped to exact tokens
    const variantClasses = {
      'primary-gradient':
        'bg-gradient-brand text-white shadow-cta-glow hover:brightness-110 hover:-translate-y-0.5',
      'primary-solid':
        'bg-[var(--primary)] text-white shadow-cta-glow hover:brightness-110 hover:-translate-y-0.5',
      'secondary-outline':
        'bg-transparent text-[var(--text-heading)] border border-[var(--border)] hover:border-[var(--border-strong)] hover:bg-white/[0.04]',
      ghost:
        'bg-transparent text-[var(--text-heading)] hover:text-white hover:bg-white/[0.05] border-transparent',
      'success-green':
        'bg-[var(--success)] text-white shadow-green-glow hover:brightness-105 hover:-translate-y-0.5',
      white:
        'bg-white text-[var(--bg-base)] font-extrabold hover:bg-slate-100 hover:shadow-lg hover:-translate-y-0.5',
      'card-play':
        'w-full bg-transparent text-[var(--text-heading)] border border-[var(--border-strong)] rounded-full hover:bg-[var(--primary)] hover:border-[var(--primary)] hover:text-white justify-between px-4 py-2 text-[13px]',
      'pill-link':
        'bg-transparent text-[var(--primary)] hover:text-white p-0 gap-1 text-[13px] font-bold hover:translate-x-0.5 justify-start',
    }[variant];

    const content = (
      <>
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {!isLoading && leftIcon}
        <span>{children}</span>
        {!isLoading && rightIcon}
        {variant === 'card-play' && !rightIcon && (
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        )}
      </>
    );

    if (href) {
      return (
        <Link
          href={href}
          className={`${baseClasses} ${variant === 'pill-link' ? '' : sizeClasses} ${variantClasses} ${className}`}
          aria-disabled={disabled || isLoading}
        >
          {content}
        </Link>
      );
    }

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${baseClasses} ${variant === 'pill-link' ? '' : sizeClasses} ${variantClasses} ${className}`}
        {...props}
      >
        {content}
      </button>
    );
  },
);

Button.displayName = 'Button';
