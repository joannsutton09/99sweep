'use client';

import { useEffect, useMemo, useSyncExternalStore } from 'react';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  dateOfBirth?: string;
  goldCoins: number;
  sweepsCoins: number;
  createdAt: string;
}

const subscribe = (callback: () => void) => {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener('auth-changed', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('auth-changed', callback);
  };
};

const getSnapshot = () => {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem('99_current_user');
  } catch {
    return null;
  }
};

const getServerSnapshot = () => null;

let hydratedOnce = false;

function persistSessionLocally(
  authUser: AuthUser,
  wallet?: {
    gold_coins?: number;
    sweeps_coins?: number;
    sweeps_coins_unplayed?: number;
    sweeps_coins_redeemable?: number;
  } | null,
  favoriteSlugs?: string[],
  ledgerEntries?: Array<{
    id?: string;
    currency?: 'GC' | 'SC';
    amount?: number;
    balance_after?: number;
    reason?: string;
    created_at?: string;
  }>,
) {
  localStorage.setItem('99_current_user', JSON.stringify(authUser));
  if (wallet) {
    localStorage.setItem(
      '99s_user_wallet',
      JSON.stringify({
        goldCoins: Number(wallet.gold_coins ?? authUser.goldCoins),
        sweepsCoins: Number(wallet.sweeps_coins ?? authUser.sweepsCoins),
        sweepsCoinsUnplayed: Number(wallet.sweeps_coins_unplayed ?? authUser.sweepsCoins),
        sweepsCoinsRedeemable: Number(wallet.sweeps_coins_redeemable ?? 0),
      }),
    );
    window.dispatchEvent(new Event('99s_wallet_updated'));
  }
  if (Array.isArray(ledgerEntries) && ledgerEntries.length > 0) {
    const mapped = ledgerEntries.map((e, i) => ({
      id: e.id || `led_${i}`,
      currency: e.currency || 'SC',
      amount: Number(e.amount ?? 0),
      balanceAfter: Number(e.balance_after ?? 0),
      reason: e.reason || 'welcome_bonus',
      createdAt: e.created_at || new Date().toISOString(),
    }));
    localStorage.setItem('99s_user_ledger', JSON.stringify(mapped));
    window.dispatchEvent(new Event('99s_wallet_updated'));
  } else if (!localStorage.getItem('99s_user_ledger')) {
    const initialLedger = [
      {
        id: 'led_welcome_gc',
        currency: 'GC',
        amount: 500,
        balanceAfter: 500,
        reason: 'welcome_bonus',
        createdAt: authUser.createdAt || new Date().toISOString(),
      },
      {
        id: 'led_welcome_sc',
        currency: 'SC',
        amount: 5,
        balanceAfter: 5,
        reason: 'welcome_bonus',
        createdAt: authUser.createdAt || new Date().toISOString(),
      },
    ];
    localStorage.setItem('99s_user_ledger', JSON.stringify(initialLedger));
  }
  if (Array.isArray(favoriteSlugs)) {
    localStorage.setItem('99_favorites', JSON.stringify(favoriteSlugs));
    window.dispatchEvent(new Event('favorites-changed'));
  }
  window.dispatchEvent(new Event('auth-changed'));
}

export function useAuth() {
  const userJson = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (hydratedOnce || typeof window === 'undefined') return;
    hydratedOnce = true;
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.authenticated && res.user) {
          persistSessionLocally(res.user, res.wallet, res.favoriteSlugs, res.ledger);
        }
      })
      .catch(() => {
        // Keep local snapshot if offline
      });
  }, []);

  const user = useMemo<AuthUser | null>(() => {
    if (!userJson) return null;
    try {
      return JSON.parse(userJson);
    } catch {
      return null;
    }
  }, [userJson]);

  const login = (email: string, fullName?: string): AuthUser => {
    const existing = user;
    const authUser: AuthUser = {
      id: existing?.id || 'usr_' + Math.random().toString(36).slice(2, 9),
      fullName: fullName || existing?.fullName || email.split('@')[0],
      email,
      goldCoins: existing?.goldCoins ?? 500,
      sweepsCoins: existing?.sweepsCoins ?? 5,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };

    localStorage.setItem('99_current_user', JSON.stringify(authUser));
    window.dispatchEvent(new Event('auth-changed'));
    return authUser;
  };

  const loginWithApi = async (
    email: string,
    password: string,
  ): Promise<{ ok: boolean; code?: string; error?: string; user?: AuthUser }> => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.success || !data?.user) {
      return { ok: false, code: data?.code, error: data?.error || 'Invalid email or password.' };
    }
    persistSessionLocally(data.user, data.wallet, data.favoriteSlugs, data.ledger);
    return { ok: true, user: data.user };
  };

  const signup = (fullName: string, email: string, dateOfBirth: string): AuthUser => {
    const authUser: AuthUser = {
      id: 'usr_' + Math.random().toString(36).slice(2, 9),
      fullName,
      email,
      dateOfBirth,
      goldCoins: 500,
      sweepsCoins: 5,
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem('99_current_user', JSON.stringify(authUser));
    window.dispatchEvent(new Event('auth-changed'));
    return authUser;
  };

  const signupWithApi = async (
    fullName: string,
    email: string,
    password: string,
    dateOfBirth: string,
    referralCode?: string,
  ): Promise<{
    ok: boolean;
    error?: string;
    user?: AuthUser;
    needsEmailVerification?: boolean;
  }> => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName,
        email,
        password,
        dateOfBirth,
        ...(referralCode ? { referralCode } : {}),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.success || !data?.user) {
      return { ok: false, error: data?.error || 'Unable to create account.' };
    }
    persistSessionLocally(data.user, data.wallet, [], data.ledger);
    return {
      ok: true,
      user: data.user,
      needsEmailVerification: Boolean(data.needsEmailVerification),
    };
  };

  const logout = () => {
    localStorage.removeItem('99_current_user');
    window.dispatchEvent(new Event('auth-changed'));
    fetch('/api/auth/logout', { method: 'POST' }).catch(() => null);
  };

  return {
    user,
    isLoggedIn: Boolean(user),
    login,
    loginWithApi,
    signup,
    signupWithApi,
    logout,
  };
}
