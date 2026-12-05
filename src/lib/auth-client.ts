'use client';

import { useEffect, useSyncExternalStore } from 'react';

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
          persistSessionLocally(res.user, res.wallet, res.favoriteSlugs);
        }
      })
      .catch(() => {
        // Keep local snapshot if offline
      });
  }, []);

  let user: AuthUser | null = null;
  if (userJson) {
    try {
      user = JSON.parse(userJson);
    } catch {
      user = null;
    }
  }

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
  ): Promise<{ ok: boolean; error?: string; user?: AuthUser }> => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.success || !data?.user) {
      return { ok: false, error: data?.error || 'Invalid email or password.' };
    }
    persistSessionLocally(data.user, data.wallet, data.favoriteSlugs);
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
  ): Promise<{
    ok: boolean;
    error?: string;
    user?: AuthUser;
    needsEmailVerification?: boolean;
  }> => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, password, dateOfBirth }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.success || !data?.user) {
      return { ok: false, error: data?.error || 'Unable to create account.' };
    }
    persistSessionLocally(data.user, data.wallet, []);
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
