'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Copy, Check, Eye, EyeOff, ArrowDownToLine, ArrowUpFromLine, UserPlus, Coins } from 'lucide-react';
import { useAuth } from '@/lib/auth-client';
import { useSiteSettings } from '@/lib/use-site-settings';
import { toast } from '@/components/ui/toast';
import { addLedgerEntry, getLocalWallet, saveLocalWallet } from '@/lib/wallet-ledger';

interface GameAccountData {
  id: string;
  game_slug: string;
  game_username: string;
  game_password?: string | null;
  balance_snapshot: number;
  status: string;
}

const LOCAL_ACCOUNTS_PREFIX = '99s_game_accounts_';

function generateLocalCredentials(fullName: string) {
  const first =
    fullName
      .trim()
      .split(/\s+/)[0]
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 12) || 'player';
  const lowerAlnum = 'abcdefghjkmnpqrstuvwxyz23456789';
  const alnum = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  const rand = (n: number, chars: string) =>
    Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return {
    username: `${first}_${rand(5, lowerAlnum)}`,
    password: rand(9, alnum),
  };
}

export function GameAccountPanel({
  gameSlug,
  gameTitle,
}: {
  gameSlug: string;
  gameTitle: string;
}) {
  const { user, isLoggedIn, isSupabaseEnabled } = useAuth();
  const siteSettings = useSiteSettings();
  const minTransfer = siteSettings.minGameTransferCredits;
  const [account, setAccount] = useState<GameAccountData | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<'username' | 'password' | null>(null);
  const [amount, setAmount] = useState('5');
  const [transferBusy, setTransferBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!isLoggedIn || !user) return;

    if (!isSupabaseEnabled) {
      queueMicrotask(() => {
        try {
          const raw = localStorage.getItem(`${LOCAL_ACCOUNTS_PREFIX}${user.id}`);
          const map = raw ? (JSON.parse(raw) as Record<string, GameAccountData>) : {};
          setAccount(map[gameSlug] ?? null);
        } catch {
          setAccount(null);
        }
      });
      return;
    }

    let cancelled = false;
    fetch(`/api/game-accounts?gameSlug=${encodeURIComponent(gameSlug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { accounts?: GameAccountData[] } | null) => {
        if (!cancelled && data?.accounts?.[0]) {
          setAccount({
            ...data.accounts[0],
            balance_snapshot: Number(data.accounts[0].balance_snapshot ?? 0),
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, isSupabaseEnabled, user, gameSlug]);

  const handleCreateAccount = async () => {
    if (!user) return;
    setLoading(true);
    setFeedback(null);

    if (isSupabaseEnabled) {
      const res = await fetch('/api/game-accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameSlug }),
      })
        .then((r) => r.json().catch(() => null))
        .catch(() => null);

      setLoading(false);
      if (res?.ok && res.account) {
        setAccount({
          ...res.account,
          balance_snapshot: Number(res.account.balance_snapshot ?? 0),
        });
        setFeedback({ ok: true, text: `${gameTitle} account created!` });
        toast.success(`${gameTitle} account created!`);
      } else {
        const errText = res?.error || 'Could not create game account.';
        setFeedback({ ok: false, text: errText });
        toast.error(errText);
      }
      return;
    }

    // LocalStorage fallback (1 account per player per game)
    try {
      const key = `${LOCAL_ACCOUNTS_PREFIX}${user.id}`;
      const raw = localStorage.getItem(key);
      const map = raw ? (JSON.parse(raw) as Record<string, GameAccountData>) : {};
      if (!map[gameSlug]) {
        const creds = generateLocalCredentials(user.fullName);
        map[gameSlug] = {
          id: 'ga_' + Math.random().toString(36).slice(2, 9),
          game_slug: gameSlug,
          game_username: creds.username,
          game_password: creds.password,
          balance_snapshot: 0,
          status: 'active',
        };
        localStorage.setItem(key, JSON.stringify(map));
      }
      setAccount(map[gameSlug]);
      setFeedback({ ok: true, text: `${gameTitle} account ready!` });
      toast.success(`${gameTitle} account ready!`);
    } catch {
      setFeedback({ ok: false, text: 'Unable to save game account locally.' });
      toast.error('Unable to save game account locally.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (value: string, field: 'username' | 'password') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      toast.success(field === 'username' ? 'Username copied!' : 'Password copied!');
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleTransfer = async (direction: 'wallet_to_game' | 'game_to_wallet') => {
    if (!account || !user) return;
    setFeedback(null);

    const num = Number(amount);
    if (!Number.isFinite(num) || num < minTransfer) {
      setFeedback({ ok: false, text: `Minimum transfer amount is ${minTransfer} credits.` });
      toast.error(`Minimum transfer amount is ${minTransfer} credits.`);
      return;
    }

    setTransferBusy(true);

    if (isSupabaseEnabled) {
      const res = await fetch('/api/wallet/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameSlug, direction, amount: num }),
      })
        .then((r) => r.json().catch(() => null))
        .catch(() => null);

      setTransferBusy(false);
      if (res?.ok) {
        setAccount((prev) => (prev ? { ...prev, balance_snapshot: Number(res.gameBalance) } : prev));
        const okText =
          direction === 'wallet_to_game'
            ? `Credited ${num.toFixed(2)} into ${gameTitle}.`
            : `Moved ${num.toFixed(2)} back to your wallet.`;
        setFeedback({ ok: true, text: okText });
        toast.success(okText);
        window.dispatchEvent(new Event('99s_wallet_updated'));
      } else {
        const errText = res?.error || 'Transfer failed.';
        setFeedback({ ok: false, text: errText });
        toast.error(errText);
      }
      return;
    }

    // LocalStorage fallback transfer
    const wallet = getLocalWallet();
    if (direction === 'wallet_to_game') {
      if (wallet.sweepsCoins < num) {
        setTransferBusy(false);
        setFeedback({
          ok: false,
          text: `Insufficient wallet balance (${wallet.sweepsCoins.toFixed(2)} available).`,
        });
        return;
      }
      wallet.sweepsCoins = Number((wallet.sweepsCoins - num).toFixed(2));
      const deductUnplayed = Math.min(wallet.sweepsCoinsUnplayed, num);
      wallet.sweepsCoinsUnplayed = Number((wallet.sweepsCoinsUnplayed - deductUnplayed).toFixed(2));
      wallet.sweepsCoinsRedeemable = Number(
        Math.max(0, wallet.sweepsCoinsRedeemable - (num - deductUnplayed)).toFixed(2),
      );
      saveLocalWallet(wallet);
      addLedgerEntry({
        currency: 'SC',
        amount: -num,
        balanceAfter: wallet.sweepsCoins,
        reason: 'wallet_to_game',
        referenceId: gameSlug,
      });

      const updatedBalance = Number((account.balance_snapshot + num).toFixed(2));
      const key = `${LOCAL_ACCOUNTS_PREFIX}${user.id}`;
      const raw = localStorage.getItem(key);
      const map = raw ? (JSON.parse(raw) as Record<string, GameAccountData>) : {};
      map[gameSlug] = { ...account, balance_snapshot: updatedBalance };
      localStorage.setItem(key, JSON.stringify(map));
      setAccount(map[gameSlug]);
      setFeedback({ ok: true, text: `Credited ${num.toFixed(2)} into ${gameTitle}.` });
    } else {
      if (account.balance_snapshot < num) {
        setTransferBusy(false);
        setFeedback({
          ok: false,
          text: `Insufficient game credits (${account.balance_snapshot.toFixed(2)} available).`,
        });
        return;
      }
      const updatedBalance = Number((account.balance_snapshot - num).toFixed(2));
      wallet.sweepsCoins = Number((wallet.sweepsCoins + num).toFixed(2));
      wallet.sweepsCoinsRedeemable = Number((wallet.sweepsCoinsRedeemable + num).toFixed(2));
      saveLocalWallet(wallet);
      addLedgerEntry({
        currency: 'SC',
        amount: num,
        balanceAfter: wallet.sweepsCoins,
        reason: 'game_to_wallet',
        referenceId: gameSlug,
      });

      const key = `${LOCAL_ACCOUNTS_PREFIX}${user.id}`;
      const raw = localStorage.getItem(key);
      const map = raw ? (JSON.parse(raw) as Record<string, GameAccountData>) : {};
      map[gameSlug] = { ...account, balance_snapshot: updatedBalance };
      localStorage.setItem(key, JSON.stringify(map));
      setAccount(map[gameSlug]);
      setFeedback({ ok: true, text: `Moved ${num.toFixed(2)} back to your wallet.` });
    }
    setTransferBusy(false);
  };

  if (user?.role === 'admin' || user?.role === 'staff') {
    return (
      <div className="mb-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-input)] p-4 text-left">
        <p className="text-xs font-bold tracking-wider text-[var(--accent)] uppercase">
          Staff / Admin Session
        </p>
        <p className="mt-1 text-xs text-[var(--text-body)]">
          Staff and admin accounts cannot create player game accounts or transfer credits.
        </p>
        <Link
          href="/admin"
          className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-bold text-white"
        >
          Open Admin Console
        </Link>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="mb-4 rounded-2xl border border-[var(--primary)]/35 bg-[var(--bg-input)] p-4 text-left">
        <p className="text-xs font-bold tracking-wider text-[var(--primary-text)] uppercase">
          Instant Game Account
        </p>
        <p className="mt-1 text-xs text-[var(--text-body)]">
          Sign in to auto-create your {gameTitle} login and transfer credits between your wallet and game.
        </p>
        <Link
          href={`/login?next=/games/${gameSlug}`}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-bold text-white hover:opacity-95"
        >
          <UserPlus className="h-4 w-4" />
          Sign In to Create {gameTitle} Account
        </Link>
      </div>
    );
  }

  if (!account) {
    return (
      <div className="mb-4 rounded-2xl border border-[var(--primary)]/35 bg-[var(--bg-input)] p-4 text-left">
        <p className="text-xs font-bold tracking-wider text-[var(--primary-text)] uppercase">
          Instant Game Account
        </p>
        <p className="mt-1 text-xs text-[var(--text-body)]">
          Generate your unique {gameTitle} username &amp; password in one click.
        </p>
        <button
          type="button"
          onClick={() => void handleCreateAccount()}
          disabled={loading}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-bold text-white hover:opacity-95 disabled:opacity-50"
        >
          <UserPlus className="h-4 w-4" />
          {loading ? 'Creating Account...' : `Create ${gameTitle} Account`}
        </button>
        {feedback && (
          <p className={`mt-2 text-xs font-semibold ${feedback.ok ? 'text-[var(--success)]' : 'text-[var(--danger-text)]'}`}>
            {feedback.text}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="mb-4 space-y-3 rounded-2xl border border-[var(--success)]/35 bg-[var(--bg-input)] p-4 text-left">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold tracking-wider text-[var(--success)] uppercase">
          Your {gameTitle} Account
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--gold)]/40 bg-[var(--gold)]/10 px-2.5 py-0.5 text-xs font-extrabold text-[var(--gold)]">
          <Coins className="h-3.5 w-3.5" />
          Credits: {Number(account.balance_snapshot).toFixed(2)}
        </span>
      </div>

      {/* Username */}
      <div>
        <label className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
          Username
        </label>
        <div className="mt-1 flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={account.game_username}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 font-mono text-xs text-white"
          />
          <button
            type="button"
            aria-label="Copy username"
            onClick={() => void handleCopy(account.game_username, 'username')}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-white hover:border-[var(--primary)]"
          >
            {copiedField === 'username' ? <Check className="h-4 w-4 text-[var(--success)]" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Password (masked with Show/Hide + Copy) */}
      <div>
        <label className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
          Password
        </label>
        <div className="mt-1 flex items-center gap-2">
          <input
            type={showPassword ? 'text' : 'password'}
            readOnly
            value={account.game_password || '••••••••'}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 font-mono text-xs text-white"
          />
          <button
            type="button"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            onClick={() => setShowPassword((v) => !v)}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-white hover:border-[var(--primary)]"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
          <button
            type="button"
            aria-label="Copy password"
            onClick={() => void handleCopy(account.game_password || '', 'password')}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-white hover:border-[var(--primary)]"
          >
            {copiedField === 'password' ? <Check className="h-4 w-4 text-[var(--success)]" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Credit In / Credit Out */}
      <div className="border-t border-[var(--border)] pt-3">
        <label
          htmlFor={`credit-amount-${gameSlug}`}
          className="text-[11px] font-semibold text-[var(--text-muted)] uppercase"
        >
          Transfer Credits (Min {minTransfer})
        </label>
        <input
          id={`credit-amount-${gameSlug}`}
          type="number"
          min={minTransfer}
          step="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm font-bold text-white"
        />
        {amount.trim() !== '' && (!Number.isFinite(Number(amount)) || Number(amount) < minTransfer) && (
          <p className="mt-1 text-xs font-semibold text-red-400">
            Minimum transfer amount is {minTransfer} Credits.
          </p>
        )}
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={transferBusy}
            onClick={() => void handleTransfer('wallet_to_game')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--success)] px-3 py-2 text-xs font-extrabold text-[var(--on-gold)] disabled:opacity-50"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" />
            Credit In
          </button>
          <button
            type="button"
            disabled={transferBusy}
            onClick={() => void handleTransfer('game_to_wallet')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-extrabold text-white hover:border-[var(--primary)] disabled:opacity-50"
          >
            <ArrowUpFromLine className="h-3.5 w-3.5" />
            Credit Out
          </button>
        </div>
      </div>

      {feedback && (
        <p className={`text-xs font-semibold ${feedback.ok ? 'text-[var(--success)]' : 'text-[var(--danger-text)]'}`}>
          {feedback.text}
        </p>
      )}
    </div>
  );
}
