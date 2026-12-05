import { NextResponse } from 'next/server';
import { getAuthenticatedSupabaseUser, isSupabaseConfigured } from '@/lib/supabase';
import { loadPlayerState } from '@/lib/player-db';

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ authenticated: false, source: 'local_fallback' });
  }

  const auth = await getAuthenticatedSupabaseUser();
  if (!auth) {
    return NextResponse.json({ authenticated: false, source: 'supabase' });
  }

  const state = await loadPlayerState(auth.user.id);
  const fullName =
    state?.profile?.full_name ||
    (typeof auth.user.user_metadata?.full_name === 'string'
      ? auth.user.user_metadata.full_name
      : auth.user.email?.split('@')[0] || 'Player');

  return NextResponse.json({
    authenticated: true,
    source: 'supabase',
    user: {
      id: auth.user.id,
      fullName,
      email: auth.user.email || '',
      dateOfBirth: state?.profile?.date_of_birth,
      goldCoins: Number(state?.wallet?.gold_coins ?? 500),
      sweepsCoins: Number(state?.wallet?.sweeps_coins ?? 5),
      createdAt: auth.user.created_at || new Date().toISOString(),
    },
    wallet: state?.wallet ?? null,
    favoriteSlugs: state?.favoriteSlugs ?? [],
    ledger: state?.ledger ?? [],
  });
}
