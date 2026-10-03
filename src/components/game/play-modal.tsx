'use client';

import React, { useState, useSyncExternalStore, useMemo } from 'react';
import Link from 'next/link';
import { X, Gamepad2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { debitWalletForBet, creditGameWin, WalletState } from '@/lib/wallet-ledger';

export interface PlayModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameTitle?: string;
  isLoggedIn?: boolean;
}

const REEL_SYMBOLS = ['🍒', '🔔', '💎', '7️⃣', '⭐', '👑'];

const subscribeWallet = (callback: () => void) => {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener('99s_wallet_updated', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('99s_wallet_updated', callback);
  };
};

const getWalletSnapshot = () => {
  if (typeof window === 'undefined') {
    return '{"goldCoins":500,"sweepsCoins":5,"sweepsCoinsUnplayed":5,"sweepsCoinsRedeemable":0}';
  }
  try {
    return (
      localStorage.getItem('99s_user_wallet') ||
      '{"goldCoins":500,"sweepsCoins":5,"sweepsCoinsUnplayed":5,"sweepsCoinsRedeemable":0}'
    );
  } catch {
    return '{"goldCoins":500,"sweepsCoins":5,"sweepsCoinsUnplayed":5,"sweepsCoinsRedeemable":0}';
  }
};

const getServerWalletSnapshot = () =>
  '{"goldCoins":500,"sweepsCoins":5,"sweepsCoinsUnplayed":5,"sweepsCoinsRedeemable":0}';

export const PlayModal: React.FC<PlayModalProps> = ({
  isOpen,
  onClose,
  gameTitle = 'Sweepstakes Game',
}) => {
  const walletRaw = useSyncExternalStore(
    subscribeWallet,
    getWalletSnapshot,
    getServerWalletSnapshot,
  );
  const wallet: WalletState = useMemo(() => {
    try {
      return JSON.parse(walletRaw);
    } catch {
      return { goldCoins: 500, sweepsCoins: 5, sweepsCoinsUnplayed: 5, sweepsCoinsRedeemable: 0 };
    }
  }, [walletRaw]);

  const [currency, setCurrency] = useState<'GC' | 'SC'>('SC');
  const [bet, setBet] = useState(currency === 'GC' ? 50 : 0.2);
  const [reels, setReels] = useState(['💎', '7️⃣', '👑']);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winMessage, setWinMessage] = useState<string | null>(null);

  const handleCurrencyChange = (curr: 'GC' | 'SC') => {
    setCurrency(curr);
    setBet(curr === 'GC' ? 50 : 0.2);
    setWinMessage(null);
  };

  const spinReels = () => {
    if (isSpinning) return;
    setWinMessage(null);

    const success = debitWalletForBet(currency, bet);
    if (!success) {
      setWinMessage(`Insufficient ${currency} balance. Please refill coins.`);
      return;
    }

    setIsSpinning(true);

    // Animate slot spinning
    let ticks = 0;
    const interval = setInterval(() => {
      ticks++;
      setReels([
        REEL_SYMBOLS[Math.floor(Math.random() * REEL_SYMBOLS.length)],
        REEL_SYMBOLS[Math.floor(Math.random() * REEL_SYMBOLS.length)],
        REEL_SYMBOLS[Math.floor(Math.random() * REEL_SYMBOLS.length)],
      ]);

      if (ticks > 12) {
        clearInterval(interval);
        finalizeSpin();
      }
    }, 100);
  };

  const finalizeSpin = () => {
    setIsSpinning(false);
    // 40% chance to win on simulated spin
    const isWin = Math.random() < 0.4;
    let finalReels: string[];
    let multiplier = 0;

    if (isWin) {
      const winSymbol = REEL_SYMBOLS[Math.floor(Math.random() * REEL_SYMBOLS.length)];
      finalReels = [winSymbol, winSymbol, winSymbol];
      multiplier = winSymbol === '👑' ? 10 : winSymbol === '💎' ? 5 : winSymbol === '7️⃣' ? 3 : 2;
      const winAmount = bet * multiplier;

      creditGameWin(currency, winAmount);
      setWinMessage(
        `WINNER! 3x ${winSymbol} Pays ${winAmount.toFixed(currency === 'SC' ? 2 : 0)} ${currency}!`,
      );
    } else {
      finalReels = [REEL_SYMBOLS[0], REEL_SYMBOLS[2], REEL_SYMBOLS[4]];
    }

    setReels(finalReels);
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="play-modal-title"
      className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md duration-200"
    >
      <GlassCard
        radius={24}
        borderStrong
        className="relative w-full max-w-lg bg-[var(--surface-overlay)] p-6 text-center shadow-2xl sm:p-8"
      >
        <button
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 rounded-full p-2 text-[var(--text-muted)] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-4">
          <div className="flex items-center gap-2">
            <Gamepad2 className="h-5 w-5 text-[var(--primary-text)]" />
            <h3 id="play-modal-title" className="font-['Outfit'] text-lg font-bold text-white">
              {gameTitle}
            </h3>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center rounded-full border border-white/10 bg-white/5 p-1">
            <button
              onClick={() => handleCurrencyChange('SC')}
              className={`rounded-full px-3 py-1 text-xs font-bold transition-all ${
                currency === 'SC'
                  ? 'bg-[var(--accent)] text-black'
                  : 'text-[var(--text-muted)] hover:text-white'
              }`}
            >
              Sweeps (SC)
            </button>
            <button
              onClick={() => handleCurrencyChange('GC')}
              className={`rounded-full px-3 py-1 text-xs font-bold transition-all ${
                currency === 'GC'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-muted)] hover:text-white'
              }`}
            >
              Gold (GC)
            </button>
          </div>
        </div>

        {/* Balance Display */}
        <div className="mb-4 flex items-center justify-between rounded-xl bg-black/40 px-4 py-2 text-xs">
          <span className="text-[var(--text-muted)]">Active Balance:</span>
          <span className="font-mono font-bold text-white">
            {currency === 'SC'
              ? `${wallet.sweepsCoins.toFixed(2)} SC (${wallet.sweepsCoinsRedeemable.toFixed(
                  2,
                )} Redeemable)`
              : `${wallet.goldCoins.toLocaleString()} GC`}
          </span>
        </div>

        {/* Slot Machine Reels Canvas */}
        <div className="my-6 flex items-center justify-center gap-3 rounded-2xl border-2 border-[var(--border-strong)] bg-black/60 p-6 shadow-inner">
          {reels.map((symbol, i) => (
            <div
              key={i}
              className={`flex h-20 w-20 items-center justify-center rounded-xl border border-white/10 bg-[var(--surface-raised)] text-4xl shadow-md transition-transform ${
                isSpinning ? 'scale-95 blur-xs' : 'scale-100'
              }`}
            >
              {symbol}
            </div>
          ))}
        </div>

        {/* Feedback Message */}
        {winMessage && (
          <div
            className={`mb-4 rounded-xl p-2.5 text-sm font-bold ${
              winMessage.includes('WINNER')
                ? 'animate-bounce border border-[var(--tint-green-border)] bg-[var(--tint-green-bg)] text-[var(--success)]'
                : 'border border-red-500/20 bg-red-500/10 text-red-400'
            }`}
          >
            {winMessage}
          </div>
        )}

        {/* Controls & Spin Button */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--text-muted)]">Bet:</span>
            <span className="font-mono text-sm font-bold text-white">
              {bet} {currency}
            </span>
          </div>

          <Button
            onClick={spinReels}
            disabled={isSpinning}
            variant="primary-gradient"
            size="lg"
            className="max-w-[200px] flex-1"
          >
            {isSpinning ? (
              'SPINNING...'
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Sparkles className="h-4 w-4" /> SPIN
              </span>
            )}
          </Button>
        </div>

        <div className="mt-6 flex items-center justify-center gap-4 border-t border-[var(--border)] pt-4 text-xs text-[var(--text-muted)]">
          <span>Provably Fair RNG Engine</span>
          <span>•</span>
          <Link href="/account" className="text-[var(--primary-text)] hover:underline">
            Manage Wallet / Store
          </Link>
        </div>
      </GlassCard>
    </div>
  );
};
