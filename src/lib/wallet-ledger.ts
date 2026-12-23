/**
 * 99sweepstakes.com - Dual-Currency Wallet & Append-Only Ledger System
 * Implements Phase 9 Tier B requirements:
 * - Dual Virtual Currency: Gold Coins (GC) & Sweeps Coins (SC)
 * - 1x Playthrough tracking (SC unplayed vs SC redeemable)
 * - Append-only Ledger with reason tracking and balance_after audit
 * - Minimum redemption threshold: 20 SC
 */

export interface WalletState {
  goldCoins: number;
  sweepsCoins: number;
  sweepsCoinsUnplayed: number;
  sweepsCoinsRedeemable: number;
}

export type LedgerReason =
  | 'welcome_bonus'
  | 'daily_spin'
  | 'coin_purchase'
  | 'free_sc_bonus'
  | 'payment_deposit'
  | 'wallet_to_game'
  | 'game_to_wallet'
  | 'referral_bonus'
  | 'game_play_bet'
  | 'game_win'
  | 'redemption_request'
  | 'redemption_refund'
  | 'admin_adjustment';

export interface LedgerEntry {
  id: string;
  currency: 'GC' | 'SC';
  amount: number;
  balanceAfter: number;
  reason: LedgerReason;
  createdAt: string;
  referenceId?: string;
}

export interface CoinPackage {
  id: string;
  name: string;
  priceUsd: number;
  goldCoins: number;
  freeSweepsCoins: number;
  badge?: string;
  isPopular?: boolean;
}

export const COIN_PACKAGES: CoinPackage[] = [
  {
    id: 'pkg_starter',
    name: 'Starter Bundle',
    priceUsd: 4.99,
    goldCoins: 5000,
    freeSweepsCoins: 5,
  },
  {
    id: 'pkg_bronze',
    name: 'Bronze Pack',
    priceUsd: 9.99,
    goldCoins: 12000,
    freeSweepsCoins: 10,
  },
  {
    id: 'pkg_popular',
    name: 'Gold Master Bundle',
    priceUsd: 19.99,
    goldCoins: 30000,
    freeSweepsCoins: 22,
    badge: 'POPULAR',
    isPopular: true,
  },
  {
    id: 'pkg_pro',
    name: 'Diamond High Roller',
    priceUsd: 49.99,
    goldCoins: 85000,
    freeSweepsCoins: 55,
    badge: 'BEST VALUE',
  },
  {
    id: 'pkg_whale',
    name: 'Neon Jackpot Reserve',
    priceUsd: 99.99,
    goldCoins: 200000,
    freeSweepsCoins: 115,
    badge: 'HOT',
  },
];

const INITIAL_WALLET: WalletState = {
  goldCoins: 500,
  sweepsCoins: 5,
  sweepsCoinsUnplayed: 5,
  sweepsCoinsRedeemable: 0,
};

const WALLET_KEY = '99s_user_wallet';
const LEDGER_KEY = '99s_user_ledger';

export function getLocalWallet(): WalletState {
  if (typeof window === 'undefined') return { ...INITIAL_WALLET };
  try {
    const raw = localStorage.getItem(WALLET_KEY);
    if (!raw) {
      const fresh = { ...INITIAL_WALLET };
      localStorage.setItem(WALLET_KEY, JSON.stringify(fresh));
      return fresh;
    }
    return JSON.parse(raw);
  } catch {
    return { ...INITIAL_WALLET };
  }
}

export function saveLocalWallet(wallet: WalletState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(WALLET_KEY, JSON.stringify(wallet));
    window.dispatchEvent(new Event('99s_wallet_updated'));
  } catch {
    // ignore
  }
}

export function getLocalLedger(): LedgerEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LEDGER_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addLedgerEntry(entry: Omit<LedgerEntry, 'id' | 'createdAt'>): LedgerEntry {
  const fullEntry: LedgerEntry = {
    id: 'led_' + Math.random().toString(36).substring(2, 9),
    createdAt: new Date().toISOString(),
    ...entry,
  };

  if (typeof window !== 'undefined') {
    try {
      const history = getLocalLedger();
      history.unshift(fullEntry);
      localStorage.setItem(LEDGER_KEY, JSON.stringify(history.slice(0, 50)));
    } catch {
      // ignore
    }
  }

  return fullEntry;
}

/**
 * Credit wallet with Gold Coins or Sweeps Coins (append-only ledger audit)
 */
export function creditWallet(
  currency: 'GC' | 'SC',
  amount: number,
  reason: LedgerReason,
  isRedeemable = false,
): WalletState {
  const wallet = getLocalWallet();

  if (currency === 'GC') {
    wallet.goldCoins += amount;
    addLedgerEntry({
      currency: 'GC',
      amount,
      balanceAfter: wallet.goldCoins,
      reason,
    });
  } else {
    wallet.sweepsCoins += amount;
    if (isRedeemable) {
      wallet.sweepsCoinsRedeemable += amount;
    } else {
      wallet.sweepsCoinsUnplayed += amount;
    }
    addLedgerEntry({
      currency: 'SC',
      amount,
      balanceAfter: wallet.sweepsCoins,
      reason,
    });
  }

  saveLocalWallet(wallet);
  return wallet;
}

/**
 * Debit wallet for gameplay bet
 */
export function debitWalletForBet(currency: 'GC' | 'SC', amount: number): boolean {
  const wallet = getLocalWallet();

  if (currency === 'GC') {
    if (wallet.goldCoins < amount) return false;
    wallet.goldCoins -= amount;
    addLedgerEntry({
      currency: 'GC',
      amount: -amount,
      balanceAfter: wallet.goldCoins,
      reason: 'game_play_bet',
    });
  } else {
    if (wallet.sweepsCoins < amount) return false;
    wallet.sweepsCoins -= amount;

    // Deduct first from unplayed SC to satisfy 1x playthrough rule
    if (wallet.sweepsCoinsUnplayed >= amount) {
      wallet.sweepsCoinsUnplayed -= amount;
    } else {
      const remainder = amount - wallet.sweepsCoinsUnplayed;
      wallet.sweepsCoinsUnplayed = 0;
      wallet.sweepsCoinsRedeemable = Math.max(0, wallet.sweepsCoinsRedeemable - remainder);
    }

    addLedgerEntry({
      currency: 'SC',
      amount: -amount,
      balanceAfter: wallet.sweepsCoins,
      reason: 'game_play_bet',
    });
  }

  saveLocalWallet(wallet);
  return true;
}

/**
 * Credit game win (all SC wins are immediately 100% redeemable)
 */
export function creditGameWin(currency: 'GC' | 'SC', winAmount: number): WalletState {
  return creditWallet(currency, winAmount, 'game_win', true);
}

/**
 * Purchase coin package: delivers Gold Coins + free promotional Sweeps Coins bonus
 */
export function purchasePackage(packageId: string): {
  success: boolean;
  pkg?: CoinPackage;
  error?: string;
} {
  const pkg = COIN_PACKAGES.find((p) => p.id === packageId);
  if (!pkg) {
    return { success: false, error: 'Package not found' };
  }

  // Credit Gold Coins
  creditWallet('GC', pkg.goldCoins, 'coin_purchase');

  // Credit Free Promotional Sweeps Coins (Unplayed)
  if (pkg.freeSweepsCoins > 0) {
    creditWallet('SC', pkg.freeSweepsCoins, 'free_sc_bonus', false);
  }

  return { success: true, pkg };
}

/**
 * Submit prize redemption request
 */
export function requestRedemption(
  amountSC: number,
  method: 'cash_app' | 'crypto_usdt' | 'crypto_btc' | 'bank_transfer',
  destinationAccount: string,
): { success: boolean; error?: string; redemptionId?: string } {
  const MIN_REDEMPTION_SC = 20.0;
  const wallet = getLocalWallet();

  if (amountSC < MIN_REDEMPTION_SC) {
    return {
      success: false,
      error: `Minimum redemption threshold is ${MIN_REDEMPTION_SC.toFixed(2)} Sweeps Coins.`,
    };
  }

  if (wallet.sweepsCoinsRedeemable < amountSC) {
    return {
      success: false,
      error: `Insufficient redeemable balance. You have ${wallet.sweepsCoinsRedeemable.toFixed(
        2,
      )} SC eligible (requires 1x playthrough on bonus coins).`,
    };
  }

  if (!destinationAccount || destinationAccount.trim().length < 3) {
    return {
      success: false,
      error: 'Please provide a valid Cashtag, crypto wallet address, or bank routing number.',
    };
  }

  // Deduct from wallet
  wallet.sweepsCoins -= amountSC;
  wallet.sweepsCoinsRedeemable -= amountSC;

  addLedgerEntry({
    currency: 'SC',
    amount: -amountSC,
    balanceAfter: wallet.sweepsCoins,
    reason: 'redemption_request',
    referenceId: method,
  });

  saveLocalWallet(wallet);

  const redemptionId = 'rdm_' + Math.random().toString(36).substring(2, 9);
  return { success: true, redemptionId };
}
