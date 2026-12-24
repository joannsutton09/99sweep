'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import type { Session } from '@supabase/supabase-js';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role?: 'player' | 'staff' | 'admin';
  isAffiliate?: boolean;
  dateOfBirth?: string;
  stateCode?: string | null;
  goldCoins: number;
  sweepsCoins: number;
  createdAt: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  role?: 'player' | 'staff' | 'admin';
  needsEmailVerification?: boolean;
}

const LOCAL_USER_KEY = '99_current_user';
const LOCAL_USERS_MAP_KEY = '99_local_users';

function readLocalUsersMap(): Record<string, AuthUser> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(LOCAL_USERS_MAP_KEY);
    return raw ? (JSON.parse(raw) as Record<string, AuthUser>) : {};
  } catch {
    return {};
  }
}

function writeLocalUsersMap(map: Record<string, AuthUser>): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_USERS_MAP_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function logClientAudit(
  actorEmail: string | null | undefined,
  action: string,
  entityType: string,
  actorId?: string | null,
  details?: Record<string, unknown>,
) {
  if (typeof window === 'undefined') return;
  void fetch('/api/audit-logs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      actorId: actorId ?? null,
      actorEmail: actorEmail ?? null,
      actorRole: 'player',
      action,
      entityType,
      details: details ?? {},
    }),
  }).catch(() => {});
}

function dispatchSessionEvents(): void {
  window.dispatchEvent(new Event('auth-changed'));
  window.dispatchEvent(new Event('99s_wallet_updated'));
  window.dispatchEvent(new Event('favorites-changed'));
  window.dispatchEvent(new Event('99s_spin_updated'));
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
    return localStorage.getItem(LOCAL_USER_KEY);
  } catch {
    return null;
  }
};

const getServerSnapshot = () => null;

function formatDobToIso(dob: string): string | null {
  const parts = dob.split('/').map((s) => s.trim());
  if (parts.length !== 3) return null;
  const [month, day, year] = parts.map(Number);
  if (!month || !day || !year) return null;
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function useAuth() {
  const supabaseEnabled = isSupabaseConfigured();
  const localUserJson = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [sbUser, setSbUser] = useState<AuthUser | null>(null);
  const [sbLoading, setSbLoading] = useState<boolean>(supabaseEnabled);

  useEffect(() => {
    if (!supabaseEnabled) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    let cancelled = false;

    const hydrateFromSession = async (session: Session | null) => {
      if (!session?.user) {
        if (!cancelled) {
          setSbUser(null);
          setSbLoading(false);
        }
        return;
      }

      const authUser = session.user;
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, date_of_birth, state_code, role, is_affiliate')
        .eq('id', authUser.id)
        .maybeSingle();

      if (!cancelled) {
        setSbUser({
          id: authUser.id,
          fullName:
            profile?.full_name ||
            (authUser.user_metadata?.full_name as string | undefined) ||
            (authUser.user_metadata?.name as string | undefined) ||
            authUser.email?.split('@')[0] ||
            'Player',
          email: authUser.email || '',
          role: (profile?.role as 'player' | 'staff' | 'admin' | undefined) || 'player',
          isAffiliate: Boolean(profile?.is_affiliate),
          dateOfBirth: profile?.date_of_birth || undefined,
          stateCode: profile?.state_code || null,
          goldCoins: 500,
          sweepsCoins: 5,
          createdAt: authUser.created_at,
        });
        setSbLoading(false);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      void hydrateFromSession(data.session);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      void hydrateFromSession(session);
    });

    return () => {
      cancelled = true;
      subscription.subscription.unsubscribe();
    };
  }, [supabaseEnabled]);

  let localUser: AuthUser | null = null;
  if (!supabaseEnabled && localUserJson) {
    try {
      localUser = JSON.parse(localUserJson);
    } catch {
      localUser = null;
    }
  }

  const user = supabaseEnabled ? sbUser : localUser;

  const login = async (email: string, password?: string): Promise<AuthResult> => {
    if ((process.env.NODE_ENV as string) === 'production') {
      return { ok: false, error: 'Registration service is not configured.' };
    }

    const normalizedEmail = email.trim().toLowerCase();
    const supabase = createSupabaseBrowserClient();
    if (supabase && password) {
      const { data, error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
      if (error) return { ok: false, error: error.message };
      let role: 'player' | 'staff' | 'admin' = 'player';
      if (data.user) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .maybeSingle();
        role = (prof?.role as 'player' | 'staff' | 'admin' | undefined) || 'player';
      }
      if (role === 'admin' || role === 'staff') {
        await supabase.auth.signOut();
        return {
          ok: false,
          error: 'Staff and admin accounts cannot sign in here. Please use /admin/login.',
        };
      }
      logClientAudit(normalizedEmail, 'player_login', 'auth', data.user?.id, { mode: 'supabase' });
      return { ok: true, role };
    }

    if ((process.env.NODE_ENV as string) === 'production') {
      return { ok: false, error: 'Authentication service is not configured.' };
    }

    // Local development only: check against staff/admin emails first
    try {
      const roleRes = await fetch('/api/auth/check-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail }),
      });
      if (roleRes.ok) {
        const roleJson = (await roleRes.json()) as { isStaffOrAdmin?: boolean };
        if (roleJson.isStaffOrAdmin) {
          return {
            ok: false,
            error: 'Staff and admin accounts cannot sign in here. Please use /admin/login.',
          };
        }
      }
    } catch {
      // ignore network error in offline tests
    }

    const usersMap = readLocalUsersMap();
    const existing = usersMap[normalizedEmail];
    const authUser: AuthUser = existing || {
      id: 'usr_' + Math.random().toString(36).slice(2, 9),
      fullName: normalizedEmail.split('@')[0],
      email: normalizedEmail,
      role: 'player',
      goldCoins: 500,
      sweepsCoins: 5,
      createdAt: new Date().toISOString(),
    };
    usersMap[normalizedEmail] = authUser;
    writeLocalUsersMap(usersMap);
    localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(authUser));
    dispatchSessionEvents();
    logClientAudit(normalizedEmail, 'player_login', 'auth', authUser.id, { mode: 'local' });
    return { ok: true, role: 'player' };
  };

  const loginWithOAuth = async (
    provider: 'google' | 'apple' | 'facebook',
  ): Promise<AuthResult> => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/account`,
        },
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    }

    if ((process.env.NODE_ENV as string) === 'production') {
      return { ok: false, error: 'OAuth authentication is not configured.' };
    }

    // Local development only when Supabase env vars are not configured
    const authUser: AuthUser = {
      id: 'usr_' + Math.random().toString(36).slice(2, 9),
      fullName: `${provider.charAt(0).toUpperCase() + provider.slice(1)} Player`,
      email: `${provider}.user@example.com`,
      goldCoins: 500,
      sweepsCoins: 5,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(authUser));
    window.dispatchEvent(new Event('auth-changed'));
    return { ok: true };
  };

  const signup = async (
    fullName: string,
    email: string,
    dateOfBirth: string,
    password?: string,
    referralCode?: string,
  ): Promise<AuthResult> => {
    const cleanRef = referralCode?.trim().toUpperCase() || undefined;
    const supabase = createSupabaseBrowserClient();
    if (supabase && password) {
      const isoDob = formatDobToIso(dateOfBirth);
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
          data: {
            full_name: fullName,
            date_of_birth: isoDob,
            ...(cleanRef ? { referred_by_code: cleanRef } : {}),
          },
        },
      });

      if (error) return { ok: false, error: error.message };

      if (cleanRef) {
        void fetch('/api/referrals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ referralCode: cleanRef }),
        }).catch(() => {});
      }

      // Record terms/privacy consent in Tier A consents table (non-blocking)
      void fetch('/api/consents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentSlug: 'terms-and-privacy', version: '1.0' }),
      }).catch(() => {});

      const emailVerificationRequired =
        process.env.NEXT_PUBLIC_EMAIL_VERIFICATION_ENABLED === 'true';

      if (emailVerificationRequired) {
        void fetch('/api/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'otp', to: email, fullName }),
        }).catch(() => {});
      } else {
        void fetch('/api/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'welcome', to: email, fullName }),
        }).catch(() => {});
      }

      const needsVerification = emailVerificationRequired && !data.session;
      logClientAudit(email, 'player_signup', 'auth', data.user?.id, { mode: 'supabase' });
      return { ok: true, needsEmailVerification: needsVerification };
    }

    if ((process.env.NODE_ENV as string) === 'production') {
      return { ok: false, error: 'Registration service is not configured.' };
    }

    const normalizedEmail = email.trim().toLowerCase();
    const usersMap = readLocalUsersMap();
    if (usersMap[normalizedEmail]) {
      return {
        ok: false,
        error: 'An account with this email already exists. Please sign in instead.',
      };
    }

    const authUser: AuthUser = {
      id: 'usr_' + Math.random().toString(36).slice(2, 9),
      fullName,
      email: normalizedEmail,
      role: 'player',
      dateOfBirth,
      goldCoins: 500,
      sweepsCoins: 5,
      createdAt: new Date().toISOString(),
    };
    usersMap[normalizedEmail] = authUser;
    writeLocalUsersMap(usersMap);
    localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(authUser));
    dispatchSessionEvents();
    logClientAudit(normalizedEmail, 'player_signup', 'auth', authUser.id, { mode: 'local' });
    const emailVerificationRequired =
      process.env.NEXT_PUBLIC_EMAIL_VERIFICATION_ENABLED === 'true';
    return { ok: true, needsEmailVerification: emailVerificationRequired };
  };

  const resetPassword = async (email: string): Promise<AuthResult> => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/account`,
      });
      if (error) return { ok: false, error: error.message };
    }
    return { ok: true };
  };

  const resendVerification = async (email: string): Promise<AuthResult> => {
    const supabase = createSupabaseBrowserClient();
    if (supabase && email) {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
        },
      });
      if (error) return { ok: false, error: error.message };
    }
    return { ok: true };
  };

  const logout = async () => {
    const prevEmail = user?.email ?? null;
    const prevId = user?.id ?? null;
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
      setSbUser(null);
    }
    localStorage.removeItem(LOCAL_USER_KEY);
    dispatchSessionEvents();
    if (prevEmail) {
      logClientAudit(prevEmail, 'player_logout', 'auth', prevId);
    }
  };

  const updateLocalProfile = (patch: Partial<AuthUser>) => {
    if (supabaseEnabled) {
      setSbUser((prev) => (prev ? { ...prev, ...patch } : prev));
      return;
    }
    if (!localUser) return;
    const updated = { ...localUser, ...patch };
    const usersMap = readLocalUsersMap();
    usersMap[updated.email.toLowerCase()] = updated;
    writeLocalUsersMap(usersMap);
    localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('auth-changed'));
  };

  return {
    user,
    isLoggedIn: !!user,
    isLoading: sbLoading,
    isSupabaseEnabled: supabaseEnabled,
    login,
    loginWithOAuth,
    signup,
    resetPassword,
    resendVerification,
    updateLocalProfile,
    logout,
  };
}
