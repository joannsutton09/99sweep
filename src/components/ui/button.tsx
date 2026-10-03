import React from 'react';
import Link from 'next/link';
import { ArrowRight, Loader2 } from 'lucide-react';

export type ButtonVariant =
  | 'primary-gradient'
  | 'primary-solid'
  | 'secondary-outline'
  | 'ghost'
  | 'success-green'
  | 'gold'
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
    // Base styles with WCAG focus ring and hover transitions (12px radius, bold, glow)
    const baseClasses =
      'inline-flex items-center justify-center font-extrabold tracking-tight rounded-xl transition-all duration-150 ease-out select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100';

    // Sizes: md / lg are 48px / 52px tall touch-friendly CTAs
    const sizeClasses = {
      sm: 'text-[14px] px-5 min-h-[40px] gap-1.5',
      md: 'text-[15px] px-7 min-h-[48px] gap-2',
      lg: 'text-[16px] px-9 min-h-[52px] gap-2.5',
    }[size];

    // Variants mapped to exact tokens. White text only on purple / magenta (>= 4.5:1);
    // dark text on gold and green.
    const variantClasses = {
      'primary-gradient':
        'bg-gradient-cta text-white shadow-cta-glow hover:-translate-y-0.5 hover:shadow-cta-glow-hover',
      'primary-solid':
        'bg-[var(--primary)] text-white shadow-cta-glow hover:bg-[var(--primary-deep)] hover:-translate-y-0.5 hover:shadow-cta-glow-hover',
      'secondary-outline':
        'bg-white/[0.04] text-[var(--text-heading)] border-2 border-[var(--border-strong)] hover:border-[var(--primary-hover)] hover:bg-[var(--tint-purple-bg)] hover:-translate-y-0.5',
      ghost:
        'bg-transparent text-[var(--text-heading)] hover:text-white hover:bg-white/[0.08] border-transparent',
      'success-green':
        'bg-[var(--success)] text-[var(--on-gold)] shadow-green-glow hover:brightness-105 hover:-translate-y-0.5',
      gold: 'bg-gradient-gold text-[var(--on-gold)] shadow-gold-glow hover:brightness-105 hover:-translate-y-0.5',
      white:
        'bg-white text-[var(--bg-base)] font-extrabold hover:bg-slate-100 hover:shadow-lg hover:-translate-y-0.5',
      'card-play':
        'w-full bg-gradient-cta text-white border border-white/10 shadow-[0_4px_14px_rgba(124,61,255,0.35)] hover:shadow-cta-glow-hover hover:-translate-y-0.5 justify-between px-4 py-2 min-h-[44px] text-[14px]',
      'pill-link':
        'bg-transparent text-[var(--primary-text)] hover:text-white p-0 gap-1 text-[14px] font-bold hover:translate-x-0.5 justify-start',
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
