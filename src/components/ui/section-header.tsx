import React from 'react';
import { Pill, PillTint } from './pill';

export interface SectionHeaderProps {
  eyebrow?: string;
  eyebrowTint?: PillTint;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  align?: 'center' | 'left' | 'between';
  rightElement?: React.ReactNode;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  eyebrowTint = 'purple',
  title,
  subtitle,
  align = 'center',
  rightElement,
  className = '',
}) => {
  const isBetween = align === 'between' && rightElement;
  const isCenter = align === 'center' && !isBetween;

  return (
    <div
      className={`mb-12 flex flex-col ${isBetween ? 'md:flex-row md:items-end md:justify-between' : ''} ${isCenter ? 'items-center text-center' : 'items-start text-left'} gap-6 ${className}`}
    >
      <div className={`flex flex-col gap-3 ${isCenter ? 'items-center' : 'items-start'}`}>
        {eyebrow && <Pill tint={eyebrowTint}>{eyebrow}</Pill>}
        <h2 className="font-['Outfit'] text-3xl font-black tracking-tight text-[var(--text-heading)] sm:text-[42px]">
          {title}
        </h2>
        {subtitle && (
          <p className="max-w-2xl font-['Inter'] text-base leading-relaxed text-[var(--text-body)] sm:text-[17px]">
            {subtitle}
          </p>
        )}
      </div>
      {rightElement && <div className="mt-4 md:mt-0">{rightElement}</div>}
    </div>
  );
};
