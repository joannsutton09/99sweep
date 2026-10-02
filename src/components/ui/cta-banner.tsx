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
      className={`bg-gradient-brand shadow-cta-banner relative mx-auto w-full max-w-[1140px] overflow-hidden rounded-[32px] px-6 py-16 text-center sm:py-20 ${className}`}
    >
      {/* Subtle overlay glow */}
      <div className="pointer-events-none absolute inset-0 bg-black/15" />

      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center gap-4">
        <h2 className="font-['Outfit'] text-3xl font-black tracking-tight text-white sm:text-5xl">
          {title}
        </h2>
        <p className="font-['Inter'] text-base leading-relaxed text-white/90 sm:text-lg">
          {subtitle}
        </p>
        <div className="mt-4">
          <Button href={buttonHref} variant="white" size="lg">
            {buttonText}
          </Button>
        </div>
      </div>
    </div>
  );
};
