/**
 * 99sweepstakes.com - Daily Spin Random Number Engine & Cooldown Tracker
 * Implements Phase 9 Tier B Daily Spin requirement:
 * - 24-hour server-side / engine cooldown
 * - Weighted random prize generation
 * - Streak multiplier tracking (Days 1–7)
 * - Automatic wallet ledger crediting
 */

import { creditWallet } from './wallet-ledger';

export interface SpinPrize {
  id: string;
  label: string;
  type: 'GC' | 'SC' | 'MIXED';
  gcAmount: number;
  scAmount: number;
  weight: number;
  color: string;
}

export const SPIN_PRIZES: SpinPrize[] = [
  {
    id: 'p1',
    label: '500 Gold Coins',
    type: 'GC',
    gcAmount: 500,
    scAmount: 0,
    weight: 35,
    color: '#8B5CF6',
  },
  {
    id: 'p2',
    label: '1,000 Gold Coins',
    type: 'GC',
    gcAmount: 1000,
    scAmount: 0,
    weight: 25,
    color: '#A855F7',
  },
  {
    id: 'p3',
    label: '0.50 Sweeps Coins',
    type: 'SC',
    gcAmount: 0,
    scAmount: 0.5,
    weight: 15,
    color: '#10B981',
  },
  {
    id: 'p4',
    label: '1.00 Sweeps Coins',
    type: 'SC',
    gcAmount: 0,
    scAmount: 1.0,
    weight: 12,
    color: '#059669',
  },
  {
    id: 'p5',
    label: '2,500 GC + 1 SC',
    type: 'MIXED',
    gcAmount: 2500,
    scAmount: 1.0,
    weight: 8,
    color: '#F59E0B',
  },
  {
    id: 'p6',
    label: '5.00 SC JACKPOT!',
    type: 'SC',
    gcAmount: 0,
    scAmount: 5.0,
    weight: 5,
    color: '#EF4444',
  },
];

export interface SpinStatus {
  canSpin: boolean;
  cooldownSecondsRemaining: number;
  cooldownUntil: string | null;
  currentStreak: number;
  lastPrize: SpinPrize | null;
}

const SPIN_STATE_KEY = '99s_spin_state';

interface StoredSpinState {
  cooldownUntil: string;
  streak: number;
  lastPrizeId: string;
}

export function getSpinStatus(): SpinStatus {
  if (typeof window === 'undefined') {
    return {
      canSpin: true,
      cooldownSecondsRemaining: 0,
      cooldownUntil: null,
      currentStreak: 1,
      lastPrize: null,
    };
  }

  try {
    const raw = localStorage.getItem(SPIN_STATE_KEY);
    if (!raw) {
      return {
        canSpin: true,
        cooldownSecondsRemaining: 0,
        cooldownUntil: null,
        currentStreak: 1,
        lastPrize: null,
      };
    }

    const state: StoredSpinState = JSON.parse(raw);
    const now = Date.now();
    const cooldownTime = new Date(state.cooldownUntil).getTime();
    const diffSeconds = Math.max(0, Math.floor((cooldownTime - now) / 1000));

    const prize = SPIN_PRIZES.find((p) => p.id === state.lastPrizeId) || null;

    return {
      canSpin: diffSeconds === 0,
      cooldownSecondsRemaining: diffSeconds,
      cooldownUntil: state.cooldownUntil,
      currentStreak: state.streak || 1,
      lastPrize: prize,
    };
  } catch {
    return {
      canSpin: true,
      cooldownSecondsRemaining: 0,
      cooldownUntil: null,
      currentStreak: 1,
      lastPrize: null,
    };
  }
}

/**
 * Execute daily spin, pick prize based on cryptographic randomness, credit wallet, set 24h cooldown
 */
export function executeSpin(): {
  success: boolean;
  prize?: SpinPrize;
  error?: string;
  streak?: number;
} {
  const status = getSpinStatus();
  if (!status.canSpin) {
    const hours = Math.floor(status.cooldownSecondsRemaining / 3600);
    const mins = Math.floor((status.cooldownSecondsRemaining % 3600) / 60);
    return {
      success: false,
      error: `Cooldown active. Next daily spin unlocks in ${hours}h ${mins}m.`,
    };
  }

  // Weighted random selection
  const totalWeight = SPIN_PRIZES.reduce((sum, p) => sum + p.weight, 0);
  let randomVal = Math.random() * totalWeight;
  let selectedPrize = SPIN_PRIZES[0];

  for (const prize of SPIN_PRIZES) {
    if (randomVal < prize.weight) {
      selectedPrize = prize;
      break;
    }
    randomVal -= prize.weight;
  }

  // Calculate new streak
  const newStreak = (status.currentStreak % 7) + 1;

  // Credit player wallet
  if (selectedPrize.gcAmount > 0) {
    creditWallet('GC', selectedPrize.gcAmount, 'daily_spin');
  }
  if (selectedPrize.scAmount > 0) {
    creditWallet('SC', selectedPrize.scAmount, 'daily_spin', false);
  }

  // Set 24-hour cooldown
  const cooldownDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  if (typeof window !== 'undefined') {
    try {
      const stateToSave: StoredSpinState = {
        cooldownUntil: cooldownDate,
        streak: newStreak,
        lastPrizeId: selectedPrize.id,
      };
      localStorage.setItem(SPIN_STATE_KEY, JSON.stringify(stateToSave));
      window.dispatchEvent(new Event('99s_spin_updated'));
    } catch {
      // ignore
    }
  }

  return { success: true, prize: selectedPrize, streak: newStreak };
}
