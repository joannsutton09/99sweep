import React from 'react';
import { Button } from './button';

export interface CtaBannerProps {
  title?: string;
  subtitle?: string;
  buttonText?: string;
  buttonHref?: string;
  className?: string;
}

export const CtaBanner: React.FC<CtaBannerProps> = ({
  title = 'Ready to Play?',
  subtitle = 'Join 50,000+ active players winning daily jackpots. No downloads required.',
  buttonText = 'Create Free Account',
  buttonHref = '/signup',
  className = '',
}) => {
  return (
    <div
      className={`bg-gradient-banner shadow-cta-banner relative mx-auto w-full max-w-[1140px] overflow-hidden rounded-[32px] border border-white/20 px-6 py-16 text-center sm:py-20 ${className}`}
    >
      {/* Subtle overlay glow */}
      <div className="pointer-events-none absolute inset-0 bg-black/15" />
      <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[70%] -translate-x-1/2 rounded-full bg-white/20 blur-[90px]" />

      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center gap-4">
        <h2 className="font-['Outfit'] text-4xl font-black tracking-tight text-white sm:text-[56px]">
          {title}
        </h2>
        <p className="font-['Inter'] text-lg leading-relaxed text-white sm:text-xl">{subtitle}</p>
        <div className="mt-4">
          <Button href={buttonHref} variant="white" size="lg">
            {buttonText}
          </Button>
        </div>
      </div>
    </div>
  );
};
