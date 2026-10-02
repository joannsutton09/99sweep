import React from 'react';
import { Logo } from '@/components/ui/logo';
import { GlassCard } from '@/components/ui/glass-card';

export interface AuthCardProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  width?: 'login' | 'signup';
  className?: string;
}

export const AuthCard: React.FC<AuthCardProps> = ({
  title,
  subtitle,
  children,
  width = 'login',
  className = '',
}) => {
  const widthClasses = width === 'signup' ? 'max-w-[520px]' : 'max-w-[480px]';

  return (
    <GlassCard
      radius={32}
      borderStrong
      className={`mx-auto w-full ${widthClasses} bg-[#0E0E1C]/85 p-8 shadow-2xl backdrop-blur-xl sm:p-12 ${className}`}
    >
      <div className="flex flex-col items-center text-center">
        <Logo size={48} showWordmark={false} />
        <h1 className="mt-5 font-['Outfit'] text-[28px] font-black tracking-tight text-[var(--text-heading)]">
          {title}
        </h1>
        <p className="mt-1.5 font-['Inter'] text-[14px] text-[var(--text-body)]">{subtitle}</p>
      </div>
      <div className="mt-8">{children}</div>
    </GlassCard>
  );
};
