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
        'rounded-full bg-[image:var(--royale-gradient-gold)] text-[#1b0d00] font-black shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_4px_14px_rgba(255,180,20,0.45)] hover:brightness-105',
      'primary-solid':
        'rounded-full bg-[image:var(--royale-gradient-gold)] text-[#1b0d00] font-black shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_4px_14px_rgba(255,180,20,0.45)] hover:brightness-105',
      'secondary-outline':
        'rounded-full bg-white/10 text-white border border-white/55 hover:bg-white/20',
      ghost:
        'bg-transparent text-[var(--text-heading)] hover:text-white hover:bg-white/[0.08] border-transparent',
      'success-green':
        'bg-[var(--success)] text-[var(--on-gold)] shadow-green-glow hover:brightness-105 hover:-translate-y-0.5',
      gold: 'rounded-full bg-[image:var(--royale-gradient-gold)] text-[#1b0d00] font-black shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_4px_14px_rgba(255,180,20,0.45)] hover:brightness-105',
      white:
        'bg-white text-[var(--bg-base)] font-extrabold hover:bg-slate-100 hover:shadow-lg hover:-translate-y-0.5',
      'card-play':
        'w-full rounded-full bg-[image:var(--royale-gradient-gold)] text-[#1b0d00] font-black shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_4px_14px_rgba(255,180,20,0.45)] hover:brightness-105 justify-between px-4 py-2 min-h-[44px] text-[14px]',
      'pill-link':
        'bg-transparent text-[var(--royale-gold)] hover:text-white p-0 gap-1 text-[14px] font-bold hover:translate-x-0.5 justify-start',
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
