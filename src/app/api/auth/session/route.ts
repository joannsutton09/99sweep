import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  cookieOptions,
  isSupabaseConfigured,
  SB_ACCESS_COOKIE,
  SB_REFRESH_COOKIE,
  supabaseAuthFetch,
  SupabaseUser,
} from '@/lib/supabase';
import { loadPlayerState } from '@/lib/player-db';

const schema = z.object({
  access_token: z.string().min(10),
  refresh_token: z.string().optional(),
});

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ success: false }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 422 });
  }

  const userRes = await supabaseAuthFetch<SupabaseUser>('/user', {
    accessToken: parsed.data.access_token,
  });
  if (!userRes.ok || !userRes.data?.id) {
    return NextResponse.json({ success: false, error: 'Invalid session token' }, { status: 401 });
  }

  const sbUser = userRes.data;
  const state = await loadPlayerState(sbUser.id);
  const fullName =
    state?.profile?.full_name ||
    (typeof sbUser.user_metadata?.full_name === 'string'
      ? sbUser.user_metadata.full_name
      : sbUser.email?.split('@')[0] || 'Player');

  const response = NextResponse.json({
    success: true,
    user: {
      id: sbUser.id,
      fullName,
      email: sbUser.email || '',
      dateOfBirth: state?.profile?.date_of_birth,
      goldCoins: Number(state?.wallet?.gold_coins ?? 500),
      sweepsCoins: Number(state?.wallet?.sweeps_coins ?? 5),
      createdAt: sbUser.created_at || new Date().toISOString(),
    },
    wallet: state?.wallet ?? null,
    favoriteSlugs: state?.favoriteSlugs ?? [],
  });

  response.cookies.set(SB_ACCESS_COOKIE, parsed.data.access_token, cookieOptions());
  if (parsed.data.refresh_token) {
    response.cookies.set(SB_REFRESH_COOKIE, parsed.data.refresh_token, cookieOptions());
  }
  return response;
}
