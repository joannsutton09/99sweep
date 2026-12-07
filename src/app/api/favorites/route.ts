import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedSupabaseUser, supabaseAdminRest } from '@/lib/supabase';
import { loadPlayerState } from '@/lib/player-db';
import { requirePlayerAuth, unauthorizedResponse } from '@/lib/auth-guard';

export async function GET() {
  const playerAuth = await requirePlayerAuth();
  if (!playerAuth) return unauthorizedResponse();

  const auth = await getAuthenticatedSupabaseUser();
  if (!auth) {
    return NextResponse.json({ success: true, source: 'local_fallback', favoriteSlugs: [] });
  }
  const state = await loadPlayerState(auth.user.id);
  return NextResponse.json({
    success: true,
    source: 'supabase',
    favoriteSlugs: state?.favoriteSlugs ?? [],
  });
}

const toggleSchema = z.object({
  slug: z.string().trim().min(1),
});

export async function POST(request: NextRequest) {
  const playerAuth = await requirePlayerAuth();
  if (!playerAuth) return unauthorizedResponse();

  const auth = await getAuthenticatedSupabaseUser();
  if (!auth) {
    return NextResponse.json({ success: true, source: 'local_fallback' });
  }

  const body = await request.json().catch(() => null);
  const parsed = toggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: 'Invalid slug' }, { status: 422 });
  }

  const gameRes = await supabaseAdminRest<Array<{ id: string }>>(
    `/games?slug=eq.${encodeURIComponent(parsed.data.slug)}&select=id&limit=1`,
  );
  const gameId = Array.isArray(gameRes.data) ? gameRes.data[0]?.id : undefined;
  if (!gameId) {
    return NextResponse.json({ success: true, source: 'supabase', note: 'Game not in DB table' });
  }

  const existing = await supabaseAdminRest<Array<{ id: string }>>(
    `/favorites?user_id=eq.${encodeURIComponent(auth.user.id)}&game_id=eq.${encodeURIComponent(gameId)}&limit=1`,
  );

  if (Array.isArray(existing.data) && existing.data.length > 0) {
    await supabaseAdminRest(`/favorites?id=eq.${encodeURIComponent(existing.data[0].id)}`, {
      method: 'DELETE',
    });
    return NextResponse.json({ success: true, favorited: false });
  }

  await supabaseAdminRest('/favorites', {
    method: 'POST',
    body: { user_id: auth.user.id, game_id: gameId },
  });
  return NextResponse.json({ success: true, favorited: true });
}
