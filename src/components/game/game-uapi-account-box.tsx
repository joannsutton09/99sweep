'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDownCircle, ArrowUpCircle, Copy, Check, Eye, EyeOff, Play, UserPlus } from 'lucide-react';
import { useAuth } from '@/lib/auth-client';
import { LeadRow } from '@/components/home/royale/chat-hero';
import { toast } from '@/components/ui/toast-provider';

interface StoredGameAccount {
  account_id?: string;
  game_code: string;
  game_username: string;
  game_password: string;
  balance?: number;
  player_game_url?: string;
}

export interface GameUapiAccountBoxProps {
  gameSlug: string;
  gameTitle: string;
  leadId: string;
  fallbackPlayerUrl?: string | null;
}

export const GameUapiAccountBox: React.FC<GameUapiAccountBoxProps> = ({
  gameSlug,
  gameTitle,
  leadId,
  fallbackPlayerUrl,
}) => {
  const { user, isLoggedIn } = useAuth();
  const [account, setAccount] = useState<StoredGameAccount | null>(null);
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(fallbackPlayerUrl || null);
  const [showPassword, setShowPassword] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<'user' | 'pass' | null>(null);

  const [transferAmount, setTransferAmount] = useState('5');
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferMsg, setTransferMsg] = useState<{ ok?: boolean; text?: string } | null>(null);
  const [gameBalance, setGameBalance] = useState<number | null>(null);
  const createdRef = useRef(false);

  const userId = user?.id;
  const userEmail = user?.email;
  const userFullName = user?.fullName;
  const storageKey = userId ? `99_uapi_accounts_${userId}` : userEmail ? `99_uapi_accounts_${userEmail}` : null;

  const saveAccountLocally = useCallback(
    (saved: StoredGameAccount) => {
      if (!storageKey) return;
      try {
        const raw = localStorage.getItem(storageKey);
        const map: Record<string, StoredGameAccount> = raw ? JSON.parse(raw) : {};
        map[gameSlug] = saved;
        localStorage.setItem(storageKey, JSON.stringify(map));
      } catch {
        // ignore
      }
    },
    [storageKey, gameSlug],
  );

  const refreshGameBalance = useCallback(async (accUsername: string, gameCode: string) => {
    try {
      const res = await fetch(
        `/api/wallet?account=${encodeURIComponent(accUsername)}&game_code=${encodeURIComponent(gameCode)}`,
      );
      const json = await res.json().catch(() => null);
      const bal = json?.uapi?.data?.balance;
      if (typeof bal === 'number') setGameBalance(bal);
    } catch {
      // ignore
    }
  }, []);

  // Ensure launch URL is available when account exists
  useEffect(() => {
    if (account?.player_game_url) {
      setResolvedUrl(account.player_game_url);
      return;
    }
    if (fallbackPlayerUrl) {
      setResolvedUrl(fallbackPlayerUrl);
      return;
    }
    if (!account) return;
    fetch(`/api/uapi/games/${encodeURIComponent(gameSlug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.player_game_url) setResolvedUrl(res.player_game_url);
      })
      .catch(() => null);
  }, [account, fallbackPlayerUrl, gameSlug]);

  // Load existing account for this user + game from localStorage and backend
  useEffect(() => {
    if (!isLoggedIn || !storageKey) {
      return;
    }

    let localFound: StoredGameAccount | null = null;
    try {
      const raw = localStorage.getItem(storageKey);
      const map: Record<string, StoredGameAccount> = raw ? JSON.parse(raw) : {};
      if (map[gameSlug]?.game_username) {
        localFound = map[gameSlug];
        setAccount(localFound);
        if (typeof localFound.balance === 'number') setGameBalance(localFound.balance);
        refreshGameBalance(localFound.game_username, localFound.game_code);
      }
    } catch {
      // ignore
    }

    if (!localFound && !createdRef.current) {
      const firstName = (userFullName || userEmail?.split('@')[0] || 'Player').split(/\s+/)[0];
      fetch(
        `/api/uapi/accounts?game_code=${encodeURIComponent(gameSlug)}&first_name=${encodeURIComponent(firstName)}`,
      )
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => {
          if (createdRef.current) return;
          if (json?.success && json?.data?.game_username) {
            const loaded: StoredGameAccount = {
              account_id: json.data.account_id,
              game_code: json.data.game_code,
              game_username: json.data.game_username,
              game_password: json.data.game_password || '',
              balance: typeof json.data.balance === 'number' ? json.data.balance : undefined,
              player_game_url: json.data.player_game_url || fallbackPlayerUrl || undefined,
            };
            setAccount(loaded);
            if (typeof loaded.balance === 'number') setGameBalance(loaded.balance);
            saveAccountLocally(loaded);
            refreshGameBalance(loaded.game_username, loaded.game_code);
          }
        })
        .catch(() => null);
    }
  }, [isLoggedIn, userId, userEmail, userFullName, storageKey, gameSlug, fallbackPlayerUrl, saveAccountLocally, refreshGameBalance]);

  const handleCreateAccount = async () => {
    if (!user || isCreating) return;
    setError(null);
    setIsCreating(true);

    try {
      const firstName = (user.fullName || user.email.split('@')[0] || 'Player').split(/\s+/)[0];
      const res = await fetch('/api/uapi/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          game_code: gameSlug,
          first_name: firstName,
          existing_username: account?.game_username,
        }),
      });
      const json = await res.json().catch(() => ({}));
      const rawData = json?.data ?? json;
      const username = rawData?.game_username || rawData?.username;
      if (!res.ok || !username) {
        const msg = json?.message || json?.error || 'Could not create game account.';
        setError(msg);
        toast.error(msg);
        return;
      }

      const saved: StoredGameAccount = {
        account_id: rawData.account_id || rawData.id,
        game_code: rawData.game_code || gameSlug,
        game_username: username,
        game_password: rawData.game_password || rawData.password || '',
        balance: typeof rawData.balance === 'number' ? rawData.balance : 0,
        player_game_url: rawData.player_game_url || fallbackPlayerUrl || undefined,
      };

      createdRef.current = true;
      setAccount(saved);
      setGameBalance(saved.balance ?? 0);
      if (saved.player_game_url) setResolvedUrl(saved.player_game_url);
      saveAccountLocally(saved);
      toast.success(`${gameTitle} account created!`);
    } catch (err) {
      const msg = (err as Error)?.message || 'Network error while creating account.';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsCreating(false);
    }
  };

  const handleTransfer = async (direction: 'in' | 'out') => {
    if (!account || isTransferring) return;
    const credits = parseFloat(transferAmount);
    if (!credits || (direction === 'in' && credits < 5) || (direction === 'out' && credits <= 0)) {
      const msg =
        direction === 'in' ? 'Minimum Credit In amount is 5.' : 'Enter a valid amount to Credit Out.';
      setTransferMsg({ ok: false, text: msg });
      toast.error(msg);
      return;
    }

    // Check player's own wallet balance before attempting recharge (Credit In)
    if (direction === 'in') {
      try {
        const walletRaw = localStorage.getItem('99s_user_wallet');
        const walletObj = walletRaw ? JSON.parse(walletRaw) : null;
        const playerBalance =
          typeof walletObj?.sweepsCoins === 'number'
            ? walletObj.sweepsCoins
            : user?.sweepsCoins ?? 0;
        if (credits > playerBalance) {
          const msg = 'Insufficient balance in your wallet. Please deposit funds first.';
          setTransferMsg({ ok: false, text: msg });
          toast.error(msg);
          return;
        }
      } catch {
        // ignore parse errors
      }
    }

    setIsTransferring(true);
    setTransferMsg(null);

    try {
      const endpoint =
        direction === 'in' ? '/api/uapi/wallet/transfer-in' : '/api/uapi/wallet/transfer-out';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          game_code: account.game_code || gameSlug,
          account: account.game_username,
          credits,
          ...(direction === 'in' ? { type: 'deposit', notes: 'Player vault credit in' } : {}),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        const msg = json?.message || json?.error || `Credit ${direction} failed.`;
        setTransferMsg({ ok: false, text: msg });
        toast.error(msg);
        return;
      }

      const newAccBal = json?.data?.account_balance;
      if (typeof newAccBal === 'number') setGameBalance(newAccBal);

      // Sync player's local vault balance & ledger immediately
      try {
        const walletRaw = localStorage.getItem('99s_user_wallet');
        const w = walletRaw
          ? JSON.parse(walletRaw)
          : { goldCoins: 500, sweepsCoins: 5, sweepsCoinsUnplayed: 5, sweepsCoinsRedeemable: 0 };
        const delta = direction === 'in' ? -credits : credits;
        const nextSc = Math.max(0, Number((Number(w.sweepsCoins ?? 0) + delta).toFixed(2)));
        const nextRedeemable =
          direction === 'out'
            ? Number((Number(w.sweepsCoinsRedeemable ?? 0) + credits).toFixed(2))
            : Math.min(nextSc, Number(w.sweepsCoinsRedeemable ?? 0));
        localStorage.setItem(
          '99s_user_wallet',
          JSON.stringify({
            ...w,
            sweepsCoins: nextSc,
            sweepsCoinsRedeemable: nextRedeemable,
          }),
        );
        const ledgerRaw = localStorage.getItem('99s_user_ledger');
        const ledger = ledgerRaw ? JSON.parse(ledgerRaw) : [];
        ledger.unshift({
          id: `tx_${Date.now()}`,
          currency: 'SC',
          amount: delta,
          balanceAfter: nextSc,
          reason: direction === 'in' ? 'game_play_bet' : 'game_win',
          createdAt: new Date().toISOString(),
        });
        localStorage.setItem('99s_user_ledger', JSON.stringify(ledger.slice(0, 100)));
        window.dispatchEvent(new Event('99s_wallet_updated'));
      } catch {
        // ignore
      }

      const okMsg =
        direction === 'in'
          ? `Loaded ${credits} credits into ${gameTitle}!`
          : `Withdrew ${credits} credits back to vault!`;
      setTransferMsg({ ok: true, text: okMsg });
      toast.success(okMsg);
    } catch (err) {
      const msg = (err as Error)?.message || 'Network error during transfer.';
      setTransferMsg({ ok: false, text: msg });
      toast.error(msg);
    } finally {
      setIsTransferring(false);
    }
  };

  const copyText = (val: string, which: 'user' | 'pass') => {
    navigator.clipboard?.writeText(val);
    setCopiedField(which);
    toast.success(which === 'user' ? 'Username copied!' : 'Password copied!');
    setTimeout(() => setCopiedField(null), 1500);
  };

  // Guest / logged-out view: preserve original Play Now + WhatsApp LeadRow
  if (!isLoggedIn) {
    return (
      <>
        <a
          href={fallbackPlayerUrl ?? '#get-started'}
          target={fallbackPlayerUrl ? '_blank' : undefined}
          rel={fallbackPlayerUrl ? 'noopener noreferrer' : undefined}
          className="royale-btn-gold mt-6 w-full max-w-[340px] justify-center py-3.5 text-lg"
        >
          <Play className="h-5 w-5 fill-current" aria-hidden /> Play Now
        </a>
        <div id="get-started" className="mt-4 w-full max-w-[340px] scroll-mt-32">
          <p className="mb-2 text-sm font-semibold text-white">
            Leave your WhatsApp number and we&apos;ll set up {gameTitle} for you.
          </p>
          <LeadRow game={{ id: leadId, name: gameTitle }} location="Game Page" />
        </div>
      </>
    );
  }

  // Logged-in view: Create Account -> Username & Password + Credit In/Out -> Play Now
  const playUrl = resolvedUrl || account?.player_game_url || fallbackPlayerUrl;

  return (
    <div className="mt-6 w-full max-w-[400px] space-y-4">
      {!account ? (
        <>
          <button
            type="button"
            onClick={handleCreateAccount}
            disabled={isCreating}
            className="royale-btn-gold w-full justify-center py-3.5 text-lg disabled:opacity-60"
          >
            <UserPlus className="h-5 w-5" aria-hidden />
            {isCreating ? 'Creating Account...' : 'Create Account'}
          </button>
          {error && (
            <p className="rounded-xl border border-red-400/30 bg-red-500/15 px-3 py-2 text-xs font-semibold text-[var(--danger-text)]">
              {error}
            </p>
          )}
        </>
      ) : (
        <div className="royale-card space-y-3 rounded-2xl border border-[var(--border-strong)] p-4 text-left">
          <div className="flex items-center justify-between gap-2">
            <p className="font-['Outfit'] text-xs font-bold tracking-wider text-[var(--accent)] uppercase">
              Your {gameTitle} Account
            </p>
            {gameBalance !== null && (
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-xs font-bold text-[var(--success)]">
                Balance: {gameBalance.toFixed(2)}
              </span>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
              Username
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-[var(--bg-input)] px-3 py-2">
              <input
                type="text"
                readOnly
                value={account.game_username}
                className="w-full bg-transparent font-mono text-sm font-bold text-white outline-none"
              />
              <button
                type="button"
                onClick={() => copyText(account.game_username, 'user')}
                aria-label="Copy username"
                className="text-[var(--text-muted)] hover:text-white"
              >
                {copiedField === 'user' ? (
                  <Check className="h-4 w-4 text-[var(--success)]" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
              Password
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-[var(--bg-input)] px-3 py-2">
              <input
                type={showPassword ? 'text' : 'password'}
                readOnly
                value={account.game_password}
                className="w-full bg-transparent font-mono text-sm font-bold text-white outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-[var(--text-muted)] hover:text-white"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => copyText(account.game_password, 'pass')}
                aria-label="Copy password"
                className="text-[var(--text-muted)] hover:text-white"
              >
                {copiedField === 'pass' ? (
                  <Check className="h-4 w-4 text-[var(--success)]" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Credit In (min 5) / Credit Out from Player Vault */}
          <div className="border-t border-white/10 pt-3">
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-muted)]">
              Vault Transfer (Min Credit In: 5)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                step="1"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
                className="w-24 rounded-xl border border-white/15 bg-[var(--bg-input)] px-3 py-2 font-mono text-sm font-bold text-white outline-none"
              />
              <button
                type="button"
                disabled={isTransferring}
                onClick={() => handleTransfer('in')}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--success)]/20 px-3 py-2 text-xs font-extrabold text-[var(--success)] transition-colors hover:bg-[var(--success)]/30 disabled:opacity-50"
              >
                <ArrowDownCircle className="h-4 w-4" aria-hidden />
                Credit In
              </button>
              <button
                type="button"
                disabled={isTransferring}
                onClick={() => handleTransfer('out')}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-extrabold text-white transition-colors hover:bg-white/20 disabled:opacity-50"
              >
                <ArrowUpCircle className="h-4 w-4" aria-hidden />
                Credit Out
              </button>
            </div>
            {transferMsg?.text && (
              <p
                className={`mt-2 text-xs font-semibold ${
                  transferMsg.ok ? 'text-[var(--success)]' : 'text-[var(--danger-text)]'
                }`}
              >
                {transferMsg.text}
              </p>
            )}
          </div>

          <a
            href={playUrl || '#'}
            target={playUrl ? '_blank' : undefined}
            rel={playUrl ? 'noopener noreferrer' : undefined}
            onClick={(e) => {
              if (!playUrl) {
                e.preventDefault();
                toast.info('Launch URL is not configured for this game yet.');
              }
            }}
            className="royale-btn-gold mt-2 w-full justify-center py-3 text-base"
          >
            <Play className="h-5 w-5 fill-current" aria-hidden /> Play Now
          </a>
        </div>
      )}
    </div>
  );
};
