'use client';

import { useSyncExternalStore } from 'react';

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

export function useAuth() {
  const userJson = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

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

  const signup = (fullName: string, email: string, dateOfBirth: string): AuthUser => {
    const authUser: AuthUser = {
      id: 'usr_' + Math.random().toString(36).slice(2, 9),
      fullName,
      email,
      dateOfBirth,
      goldCoins: 500, // Welcome bonus per copy: 500 GC + 5 SC
      sweepsCoins: 5,
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem('99_current_user', JSON.stringify(authUser));
    window.dispatchEvent(new Event('auth-changed'));
    return authUser;
  };

  const logout = () => {
    localStorage.removeItem('99_current_user');
    window.dispatchEvent(new Event('auth-changed'));
  };

  return {
    user,
    isLoggedIn: Boolean(user),
    login,
    signup,
    logout,
  };
}
