import { cookies } from 'next/headers';
import { env } from '@/config/env';

export const SB_ACCESS_COOKIE = '99_sb_access';
export const SB_REFRESH_COOKIE = '99_sb_refresh';

export interface SupabaseUser {
  id: string;
  email?: string;
  email_confirmed_at?: string | null;
  user_metadata?: Record<string, unknown>;
  created_at?: string;
}

export interface SupabaseSession {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
  user: SupabaseUser;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(env.NEXT_PUBLIC_SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);
}

function getBaseUrl(): string {
  if (!env.NEXT_PUBLIC_SUPABASE_URL) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL is not configured.');
  }
  return env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, '');
}

export async function supabaseAuthFetch<T = Record<string, unknown>>(
  path: string,
  options?: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    body?: unknown;
    accessToken?: string;
  },
): Promise<{ ok: boolean; status: number; data: T }> {
  const baseUrl = getBaseUrl();
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const headers: Record<string, string> = {
    apikey: anonKey,
    Accept: 'application/json',
  };
  if (options?.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options?.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  } else {
    headers.Authorization = `Bearer ${anonKey}`;
  }

  const res = await fetch(`${baseUrl}/auth/v1${path}`, {
    method: options?.method ?? 'GET',
    headers,
    body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: 'no-store',
  });

  const data = (await res.json().catch(() => ({}))) as T;
  return { ok: res.ok, status: res.status, data };
}

export async function supabaseAdminRest<T = unknown>(
  pathWithQuery: string,
  options?: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    body?: unknown;
    prefer?: string;
  },
): Promise<{ ok: boolean; status: number; data: T }> {
  const baseUrl = getBaseUrl();
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const headers: Record<string, string> = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    Accept: 'application/json',
  };
  if (options?.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options?.prefer) {
    headers.Prefer = options.prefer;
  }

  const res = await fetch(`${baseUrl}/rest/v1${pathWithQuery}`, {
    method: options?.method ?? 'GET',
    headers,
    body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: 'no-store',
  });

  const data = (await res.json().catch(() => null)) as T;
  return { ok: res.ok, status: res.status, data };
}

export async function getAuthenticatedSupabaseUser(): Promise<{
  user: SupabaseUser;
  accessToken: string;
} | null> {
  if (!isSupabaseConfigured()) return null;
  const store = await cookies();
  const accessToken = store.get(SB_ACCESS_COOKIE)?.value;
  if (!accessToken) return null;

  const res = await supabaseAuthFetch<SupabaseUser>('/user', { accessToken });
  if (!res.ok || !res.data?.id) return null;
  return { user: res.data, accessToken };
}

export function cookieOptions(maxAgeSeconds: number = 60 * 60 * 24 * 7) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: maxAgeSeconds,
  };
}
