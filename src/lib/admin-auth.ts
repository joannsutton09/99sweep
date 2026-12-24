import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export const ADMIN_COOKIE = '99s_admin_session';
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 12; // 12 hours

export type AdminAuthContext =
  | {
      ok: true;
      mode: 'supabase' | 'cookie';
      admin: SupabaseClient | null;
      actorEmail: string;
      actorId: string;
      role: 'admin' | 'staff';
      permissions: string[];
    }
  | { ok: false; status: 401 | 403; error: string };

const ALL_PERMISSIONS = [
  'view_overview',
  'manage_players',
  'manage_deposits',
  'manage_redemptions',
  'manage_game_accounts',
  'manage_affiliates',
  'manage_support',
  'manage_activity',
  'manage_plans',
  'manage_settings',
  'view_audit_logs',
  'manage_staff',
] as const;

export type AdminPermission = (typeof ALL_PERMISSIONS)[number];

const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString('hex');

function getAdminSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_PASSWORD ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    EPHEMERAL_DEV_SECRET
  );
}

export function getExpectedAdminCredentials(): { username: string; password: string } | null {
  const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) return null;
  return { username, password };
}

export function signAdminToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + ADMIN_COOKIE_MAX_AGE * 1000 }),
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', getAdminSecret()).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string | undefined): { email: string } | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', getAdminSecret()).update(payload).digest('hex');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email?: string;
      exp?: number;
    };
    if (!parsed.email || !parsed.exp || Date.now() > parsed.exp) return null;
    return { email: parsed.email };
  } catch {
    return null;
  }
}

/**
 * Strictly verifies admin/staff session on every /api/admin/* request.
 * Never grants unauthenticated access.
 */
export async function requireAdmin(): Promise<AdminAuthContext> {
  const cookieStore = await cookies();
  const cookieSession = verifyAdminToken(cookieStore.get(ADMIN_COOKIE)?.value);
  const admin = createSupabaseAdminClient();

  if (cookieSession) {
    const expected = getExpectedAdminCredentials();
    if (expected && cookieSession.email.toLowerCase() === expected.username) {
      return {
        ok: true,
        mode: admin ? 'supabase' : 'cookie',
        admin,
        actorEmail: cookieSession.email,
        actorId: 'admin_console',
        role: 'admin',
        permissions: [...ALL_PERMISSIONS],
      };
    }
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase || !admin) {
    return { ok: false, status: 401, error: 'Admin login required.' };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !user.email) {
    return { ok: false, status: 401, error: 'Authentication required for admin access.' };
  }

  const allowList = (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (allowList.includes(user.email.toLowerCase())) {
    return {
      ok: true,
      mode: 'supabase',
      admin,
      actorEmail: user.email,
      actorId: user.id,
      role: 'admin',
      permissions: [...ALL_PERMISSIONS],
    };
  }

  const { data: profile } = await admin
    .from('profiles')
    .select('role, permissions')
    .eq('id', user.id)
    .maybeSingle();

  if (profile?.role === 'admin' || profile?.role === 'staff') {
    const perms = Array.isArray(profile.permissions)
      ? (profile.permissions as string[])
      : [...ALL_PERMISSIONS];
    return {
      ok: true,
      mode: 'supabase',
      admin,
      actorEmail: user.email,
      actorId: user.id,
      role: profile.role,
      permissions: perms,
    };
  }

  return { ok: false, status: 403, error: 'Forbidden: Staff or Admin role required.' };
}

export async function requirePermission(permission: AdminPermission): Promise<AdminAuthContext> {
  const ctx = await requireAdmin();
  if (!ctx.ok) return ctx;
  if (ctx.role === 'admin' || ctx.permissions.includes(permission)) {
    return ctx;
  }
  return {
    ok: false,
    status: 403,
    error: `Forbidden: Missing required permission (${permission}).`,
  };
}
