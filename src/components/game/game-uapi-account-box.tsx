'use client';

import React, { useEffect, useState } from 'react';
import { Copy, Check, Eye, EyeOff, Play, UserPlus } from 'lucide-react';
import { useAuth } from '@/lib/auth-client';
import { LeadRow } from '@/components/home/royale/chat-hero';

interface StoredGameAccount {
  account_id?: string;
  game_code: string;
  game_username: string;
  game_password: string;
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
  const [showPassword, setShowPassword] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<'user' | 'pass' | null>(null);

  const storageKey = user?.id ? `99_uapi_accounts_${user.id}` : null;

  // Load existing account for this user + game (1 account per user per game)
  useEffect(() => {
    if (!isLoggedIn || !storageKey) {
      setAccount(null);
      return;
    }
    try {
      const raw = localStorage.getItem(storageKey);
      const map: Record<string, StoredGameAccount> = raw ? JSON.parse(raw) : {};
      if (map[gameSlug]) {
        setAccount(map[gameSlug]);
      } else {
        setAccount(null);
      }
    } catch {
      setAccount(null);
    }
  }, [isLoggedIn, storageKey, gameSlug]);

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
      if (!res.ok || !json?.success || !json?.data) {
        setError(json?.message || json?.error || 'Could not create game account.');
        return;
      }

      const saved: StoredGameAccount = {
        account_id: json.data.account_id,
        game_code: json.data.game_code,
        game_username: json.data.game_username,
        game_password: json.data.game_password || '',
        player_game_url: json.data.player_game_url || fallbackPlayerUrl || undefined,
      };

      setAccount(saved);
      if (storageKey) {
        const raw = localStorage.getItem(storageKey);
        const map: Record<string, StoredGameAccount> = raw ? JSON.parse(raw) : {};
        map[gameSlug] = saved;
        localStorage.setItem(storageKey, JSON.stringify(map));
      }
    } catch (err) {
      setError((err as Error)?.message || 'Network error while creating account.');
    } finally {
      setIsCreating(false);
    }
  };

  const copyText = (val: string, which: 'user' | 'pass') => {
    navigator.clipboard?.writeText(val);
    setCopiedField(which);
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

  // Logged-in view: Create Account -> Username & Password with toggle -> Play Now
  const playUrl = account?.player_game_url || fallbackPlayerUrl;

  return (
    <div className="mt-6 w-full max-w-[380px] space-y-4">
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
          <p className="font-['Outfit'] text-xs font-bold tracking-wider text-[var(--accent)] uppercase">
            Your {gameTitle} Account
          </p>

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

          {playUrl && (
            <a
              href={playUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="royale-btn-gold mt-2 w-full justify-center py-3 text-base"
            >
              <Play className="h-5 w-5 fill-current" aria-hidden /> Play Now
            </a>
          )}
        </div>
      )}
    </div>
  );
};
