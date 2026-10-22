import React from 'react';

export interface GlowBackgroundProps {
  variant?: 'home' | 'auth' | 'subtle';
  className?: string;
}

/**
 * Royale atmosphere: cheap static radial gradients (no blur filters, no
 * backdrop-filter) layered over the page's royal-purple base.
 */
export const GlowBackground: React.FC<GlowBackgroundProps> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    style={{
      background:
        'radial-gradient(60% 40% at 85% 0%, rgba(255,61,184,0.22), transparent 70%), radial-gradient(50% 35% at 0% 10%, rgba(255,210,63,0.12), transparent 70%)',
    }}
  />
);
