import React from 'react';

export interface PasswordStrengthProps {
  password?: string;
  level?: number; // 0 to 4
  className?: string;
}

export function calculatePasswordStrength(pass: string = ''): {
  score: number;
  label: string;
  color: string;
} {
  if (!pass) return { score: 0, label: '', color: 'var(--border)' };

  let score = 0;
  if (pass.length >= 8) score += 1;
  if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 1;
  if (/[0-9]/.test(pass)) score += 1;
  if (/[^A-Za-z0-9]/.test(pass)) score += 1;

  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong password'];
  const colors = [
    'var(--border)',
    'var(--danger)',
    'var(--accent)',
    'var(--primary)',
    'var(--success)',
  ];

  return {
    score,
    label: labels[score],
    color: colors[score],
  };
}

export const PasswordStrength: React.FC<PasswordStrengthProps> = ({
  password = '',
  level,
  className = '',
}) => {
  const calculated = calculatePasswordStrength(password);
  const activeLevel = level !== undefined ? level : calculated.score;
  const label =
    level !== undefined ? (activeLevel >= 3 ? 'Strong password' : 'Fair') : calculated.label;

  return (
    <div className={`flex w-full flex-col gap-1.5 ${className}`}>
      <div className="grid h-1.5 w-full grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((bar) => (
          <div
            key={bar}
            className={`h-full rounded-sm transition-colors duration-200 ${
              bar <= activeLevel ? 'bg-[var(--success)]' : 'bg-white/10'
            }`}
          />
        ))}
      </div>
      {label && (
        <span className="font-['Inter'] text-[12px] font-semibold text-[var(--success)]">
          {label}
        </span>
      )}
    </div>
  );
};
