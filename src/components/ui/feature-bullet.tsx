import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export interface FeatureBulletProps {
  title: string;
  description: string;
  className?: string;
}

export const FeatureBullet: React.FC<FeatureBulletProps> = ({
  title,
  description,
  className = '',
}) => {
  return (
    <div className={`flex items-start gap-3.5 ${className}`}>
      <div className="mt-1 shrink-0 text-[var(--success)]">
        <CheckCircle2 className="h-5 w-5" />
      </div>
      <div className="flex flex-col">
        <h4 className="font-['Inter'] text-[16px] font-bold text-[var(--text-heading)]">{title}</h4>
        <p className="mt-1 font-['Inter'] text-[15px] leading-relaxed text-[var(--text-body)]">
          {description}
        </p>
      </div>
    </div>
  );
};
