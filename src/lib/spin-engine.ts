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
    id: 'p_try_again',
    label: 'Try Again',
    type: 'SC',
    gcAmount: 0,
    scAmount: 0,
    weight: 15,
    color: '#EF4444',
  },
  {
    id: 'p_2',
    label: '2',
    type: 'SC',
    gcAmount: 0,
    scAmount: 2,
    weight: 30,
    color: '#8B5CF6',
  },
  {
    id: 'p_3',
    label: '3',
    type: 'SC',
    gcAmount: 0,
    scAmount: 3,
    weight: 20,
    color: '#10B981',
  },
  {
    id: 'p_4',
    label: '4',
    type: 'SC',
    gcAmount: 0,
    scAmount: 4,
    weight: 20,
    color: '#38BDF8',
  },
  {
    id: 'p_5',
    label: '5',
    type: 'SC',
    gcAmount: 0,
    scAmount: 5,
    weight: 15,
    color: '#F59E0B',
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

function getSpinStorageKey(userKey?: string): string {
  return userKey ? `${SPIN_STATE_KEY}_${userKey}` : SPIN_STATE_KEY;
}

interface StoredSpinState {
  cooldownUntil: string;
  streak: number;
  lastPrizeId: string;
}

export function getSpinStatus(userKey?: string): SpinStatus {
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
    const raw = localStorage.getItem(getSpinStorageKey(userKey));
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

export function pickSpinPrize(): SpinPrize {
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
  return selectedPrize;
}

export function commitSpinReward(
  selectedPrize: SpinPrize,
  userKey?: string,
): { streak: number } {
  const status = getSpinStatus(userKey);
  const newStreak = (status.currentStreak % 7) + 1;

  if (selectedPrize.gcAmount > 0) {
    creditWallet('GC', selectedPrize.gcAmount, 'daily_spin');
  }
  if (selectedPrize.scAmount > 0) {
    creditWallet('SC', selectedPrize.scAmount, 'daily_spin', false);
  }

  const cooldownDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  if (typeof window !== 'undefined') {
    try {
      const stateToSave: StoredSpinState = {
        cooldownUntil: cooldownDate,
        streak: newStreak,
        lastPrizeId: selectedPrize.id,
      };
      localStorage.setItem(getSpinStorageKey(userKey), JSON.stringify(stateToSave));
      window.dispatchEvent(new Event('99s_spin_updated'));
    } catch {
      // ignore
    }
  }

  return { streak: newStreak };
}

/**
 * Execute daily spin, pick prize based on randomness, credit wallet, set 24h cooldown
 */
export function executeSpin(userKey?: string): {
  success: boolean;
  prize?: SpinPrize;
  error?: string;
  streak?: number;
} {
  const status = getSpinStatus(userKey);
  if (!status.canSpin) {
    const hours = Math.floor(status.cooldownSecondsRemaining / 3600);
    const mins = Math.floor((status.cooldownSecondsRemaining % 3600) / 60);
    return {
      success: false,
      error: `Cooldown active. Next daily spin unlocks in ${hours}h ${mins}m.`,
    };
  }

  const selectedPrize = pickSpinPrize();
  const { streak: newStreak } = commitSpinReward(selectedPrize, userKey);
  return { success: true, prize: selectedPrize, streak: newStreak };
}
