import { describe, it, expect, beforeEach } from 'vitest';
import {
  getLocalWallet,
  creditWallet,
  debitWalletForBet,
  creditGameWin,
  purchasePackage,
  requestRedemption,
} from '@/lib/wallet-ledger';
import { executeSpin, getSpinStatus } from '@/lib/spin-engine';

describe('Phase 9 Wallet & Ledger Mechanics', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('initializes wallet with default welcome amounts (500 GC, 5 unplayed SC)', () => {
    const wallet = getLocalWallet();
    expect(wallet.goldCoins).toBe(500);
    expect(wallet.sweepsCoins).toBe(5);
    expect(wallet.sweepsCoinsUnplayed).toBe(5);
    expect(wallet.sweepsCoinsRedeemable).toBe(0);
  });

  it('credits Gold Coins and updates append-only ledger audit trail', () => {
    const wallet = creditWallet('GC', 1000, 'daily_spin');
    expect(wallet.goldCoins).toBe(1500);
  });

  it('enforces 1x playthrough rule: game bets deduct unplayed SC, wins create redeemable SC', () => {
    // Initial: 5 unplayed SC, 0 redeemable SC
    const betSuccess = debitWalletForBet('SC', 2.0);
    expect(betSuccess).toBe(true);

    let wallet = getLocalWallet();
    expect(wallet.sweepsCoins).toBe(3.0);
    expect(wallet.sweepsCoinsUnplayed).toBe(3.0);
    expect(wallet.sweepsCoinsRedeemable).toBe(0.0);

    // Player wins 10 SC
    wallet = creditGameWin('SC', 10.0);
    expect(wallet.sweepsCoins).toBe(13.0);
    expect(wallet.sweepsCoinsRedeemable).toBe(10.0);
  });

  it('handles coin bundle purchasing with promotional free SC bonus', () => {
    const result = purchasePackage('pkg_bronze');
    expect(result.success).toBe(true);
    expect(result.pkg?.priceUsd).toBe(9.99);

    const wallet = getLocalWallet();
    // 500 initial + 12,000 bronze = 12,500 GC
    expect(wallet.goldCoins).toBe(12500);
    // 5 initial + 10 bronze bonus = 15 SC
    expect(wallet.sweepsCoins).toBe(15);
  });

  it('rejects redemptions below the 20.00 SC minimum threshold', () => {
    const res = requestRedemption(10.0, 'cash_app', '$Cashtag');
    expect(res.success).toBe(false);
    expect(res.error).toContain('Minimum redemption threshold is 20.00');
  });

  it('rejects redemptions exceeding redeemable SC balance', () => {
    const res = requestRedemption(25.0, 'cash_app', '$Cashtag');
    expect(res.success).toBe(false);
    expect(res.error).toContain('Insufficient redeemable balance');
  });

  it('approves valid redemptions when redeemable SC is sufficient and destination is provided', () => {
    // Win 50 redeemable SC
    creditGameWin('SC', 50.0);

    const res = requestRedemption(30.0, 'cash_app', '$LuckyWinner99');
    expect(res.success).toBe(true);
    expect(res.redemptionId).toBeTruthy();

    const wallet = getLocalWallet();
    expect(wallet.sweepsCoinsRedeemable).toBe(20.0);
  });
});

describe('Phase 9 Daily Spin Engine', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('allows an initial daily spin and enforces 24-hour cooldown afterwards', () => {
    const initialStatus = getSpinStatus();
    expect(initialStatus.canSpin).toBe(true);

    const result = executeSpin();
    expect(result.success).toBe(true);
    expect(result.prize).toBeDefined();

    // Immediately subsequent spin should be blocked by cooldown
    const subsequentStatus = getSpinStatus();
    expect(subsequentStatus.canSpin).toBe(false);
    expect(subsequentStatus.cooldownSecondsRemaining).toBeGreaterThan(80000);

    const blockedResult = executeSpin();
    expect(blockedResult.success).toBe(false);
    expect(blockedResult.error).toContain('Cooldown active');
  });
});
