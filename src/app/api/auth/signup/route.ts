import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  cookieOptions,
  isSupabaseConfigured,
  SB_ACCESS_COOKIE,
  SB_REFRESH_COOKIE,
  supabaseAdminRest,
  supabaseAuthFetch,
  SupabaseSession,
  SupabaseUser,
} from '@/lib/supabase';
import { ensurePlayerRecords, loadPlayerState } from '@/lib/player-db';

const schema = z.object({
  fullName: z.string().trim().min(2),
  email: z.string().trim().email(),
  password: z.string().min(8),
  dateOfBirth: z.string().min(1),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 422 },
    );
  }

  const { fullName, email, password, dateOfBirth } = parsed.data;

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        success: true,
        source: 'local_fallback',
        user: {
          id: 'usr_' + Math.random().toString(36).slice(2, 9),
          fullName,
          email,
          dateOfBirth,
          goldCoins: 500,
          sweepsCoins: 5,
          createdAt: new Date().toISOString(),
        },
      },
      { status: 201 },
    );
  }

  const signUpRes = await supabaseAuthFetch<
    Partial<SupabaseSession> & { user?: SupabaseUser; msg?: string; error_description?: string }
  >('/signup', {
    method: 'POST',
    body: {
      email,
      password,
      data: { full_name: fullName, date_of_birth: dateOfBirth },
    },
  });

  if (!signUpRes.ok) {
    return NextResponse.json(
      {
        success: false,
        error:
          signUpRes.data?.msg ||
          signUpRes.data?.error_description ||
          'Unable to create account with Supabase.',
      },
      { status: signUpRes.status || 400 },
    );
  }

  const user = signUpRes.data.user;
  if (user?.id) {
    await ensurePlayerRecords(user.id, fullName, dateOfBirth);
    await supabaseAdminRest('/consents', {
      method: 'POST',
      body: ['terms', 'privacy', 'sweepstakes-rules'].map((slug) => ({
        user_id: user.id,
        document_slug: slug,
        version: '1.0',
        user_agent: request.headers.get('user-agent') || undefined,
      })),
    });
  }

  const state = user?.id ? await loadPlayerState(user.id) : null;
  const response = NextResponse.json(
    {
      success: true,
      source: 'supabase',
      needsEmailVerification: !signUpRes.data.access_token,
      user: {
        id: user?.id ?? '',
        fullName,
        email,
        dateOfBirth,
        goldCoins: Number(state?.wallet?.gold_coins ?? 500),
        sweepsCoins: Number(state?.wallet?.sweeps_coins ?? 5),
        createdAt: user?.created_at ?? new Date().toISOString(),
      },
      wallet: state?.wallet ?? null,
    },
    { status: 201 },
  );

  if (signUpRes.data.access_token) {
    response.cookies.set(SB_ACCESS_COOKIE, signUpRes.data.access_token, cookieOptions());
  }
  if (signUpRes.data.refresh_token) {
    response.cookies.set(SB_REFRESH_COOKIE, signUpRes.data.refresh_token, cookieOptions());
  }

  return response;
}
