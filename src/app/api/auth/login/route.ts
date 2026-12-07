import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  cookieOptions,
  isSupabaseConfigured,
  SB_ACCESS_COOKIE,
  SB_REFRESH_COOKIE,
  supabaseAuthFetch,
  SupabaseSession,
} from '@/lib/supabase';
import { ensurePlayerRecords, loadPlayerState } from '@/lib/player-db';
import { checkRateLimit } from '@/lib/rate-limit';

const schema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const rl = checkRateLimit(request, 'auth-login', 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: 'Too many login attempts. Please try again shortly.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } },
    );
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid credentials' },
      { status: 422 },
    );
  }

  const { email, password } = parsed.data;

  if (!isSupabaseConfigured()) {
    const res = NextResponse.json({
      success: true,
      source: 'local_fallback',
      user: {
        id: 'usr_' + Math.random().toString(36).slice(2, 9),
        fullName: email.split('@')[0],
        email,
        goldCoins: 500,
        sweepsCoins: 5,
        createdAt: new Date().toISOString(),
      },
    });
    res.cookies.set(SB_ACCESS_COOKIE, 'local_session', cookieOptions());
    return res;
  }

  const authRes = await supabaseAuthFetch<
    SupabaseSession & { error_description?: string; msg?: string; error_code?: string }
  >('/token?grant_type=password', {
    method: 'POST',
    body: { email, password },
  });

  if (!authRes.ok || !authRes.data.access_token || !authRes.data.user?.id) {
    const rawMsg =
      authRes.data?.error_description || authRes.data?.msg || 'Invalid email or password.';
    const isUnconfirmed =
      authRes.data?.error_code === 'email_not_confirmed' ||
      /not confirmed|unconfirmed/i.test(rawMsg);

    return NextResponse.json(
      {
        success: false,
        code: isUnconfirmed ? 'EMAIL_NOT_CONFIRMED' : 'INVALID_CREDENTIALS',
        error: isUnconfirmed
          ? 'Your email address is not verified yet. Please confirm your email or resend the confirmation link below.'
          : rawMsg,
      },
      { status: isUnconfirmed ? 403 : 401 },
    );
  }

  const sbUser = authRes.data.user;
  const metaName =
    typeof sbUser.user_metadata?.full_name === 'string'
      ? sbUser.user_metadata.full_name
      : email.split('@')[0];
  const metaDob =
    typeof sbUser.user_metadata?.date_of_birth === 'string'
      ? sbUser.user_metadata.date_of_birth
      : '1995-01-01';

  await ensurePlayerRecords(sbUser.id, metaName, metaDob);
  const state = await loadPlayerState(sbUser.id);

  const response = NextResponse.json({
    success: true,
    source: 'supabase',
    user: {
      id: sbUser.id,
      fullName: state?.profile?.full_name || metaName,
      email: sbUser.email || email,
      dateOfBirth: state?.profile?.date_of_birth || metaDob,
      goldCoins: Number(state?.wallet?.gold_coins ?? 500),
      sweepsCoins: Number(state?.wallet?.sweeps_coins ?? 5),
      createdAt: sbUser.created_at || new Date().toISOString(),
    },
    wallet: state?.wallet ?? null,
    favoriteSlugs: state?.favoriteSlugs ?? [],
    ledger: state?.ledger ?? [],
  });

  response.cookies.set(SB_ACCESS_COOKIE, authRes.data.access_token, cookieOptions());
  if (authRes.data.refresh_token) {
    response.cookies.set(SB_REFRESH_COOKIE, authRes.data.refresh_token, cookieOptions());
  }
  return response;
}
