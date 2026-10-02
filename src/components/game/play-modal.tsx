'use client';

import React from 'react';
import { X, Gamepad2, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';

export interface PlayModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameTitle?: string;
  isLoggedIn?: boolean;
}

export const PlayModal: React.FC<PlayModalProps> = ({
  isOpen,
  onClose,
  gameTitle = 'Sweepstakes Game',
  isLoggedIn = false,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="play-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-black/70 animate-in fade-in duration-200"
    >
      <GlassCard
        radius={24}
        borderStrong
        className="relative w-full max-w-md p-6 sm:p-8 text-center shadow-2xl bg-[#12121E]/95"
      >
        <button
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 rounded-full p-2 text-[var(--text-muted)] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--primary)]/15 border border-[var(--primary)]/30 text-[var(--primary)]">
          <Gamepad2 className="h-8 w-8" />
        </div>

        <h3
          id="play-modal-title"
          className="mt-5 font-['Outfit'] text-2xl font-black text-[var(--text-strong)]"
        >
          {isLoggedIn ? 'Game Launch Coming Soon' : 'Create Free Account to Play'}
        </h3>

        <p className="mt-3 font-['Inter'] text-[14px] leading-relaxed text-[var(--text-body)]">
          {isLoggedIn
            ? `Ready to launch ${gameTitle}? Full gameplay integration and dual-currency sessions are scheduled for Phase 9 pending game server licensing and compliance verification.`
            : `To play ${gameTitle} and claim your 500 Gold Coins + 5 Sweeps Coins welcome bonus, sign up for your free account.`}
        </p>

        <div className="mt-6 flex flex-col gap-3">
          {isLoggedIn ? (
            <Button variant="primary-solid" size="md" onClick={onClose}>
              Got It, Thanks
            </Button>
          ) : (
            <>
              <Button href="/signup" variant="primary-gradient" size="md">
                Create Free Account
              </Button>
              <Button href="/login" variant="secondary-outline" size="md">
                Sign In
              </Button>
            </>
          )}
        </div>

        <div className="mt-4 flex items-center justify-center gap-1.5 font-['Inter'] text-[11px] text-[var(--text-muted)]">
          <ShieldAlert className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>No purchase necessary. 18+ only. Void where prohibited.</span>
        </div>
      </GlassCard>
    </div>
  );
};
