import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { gamesCatalogue } from '@/content/games-data';

/**
 * GET /api/games -> Returns published games from Supabase (with features/specs/similar)
 * or falls back to static gamesCatalogue when Supabase is unconfigured or empty.
 */
export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { source: 'static', games: gamesCatalogue },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } },
    );
  }

  const { data, error } = await supabase
    .from('games')
    .select(
      `
      id, slug, title, genre, badge, is_featured_spotlight, rtp_percent, rating,
      provider, volatility, max_win_ratio, min_bet_sc, max_bet_sc, short_description,
      cover_url, sort_order,
      game_features(title, body, sort_order),
      game_specs(label, value, sort_order),
      game_similar!game_similar_game_id_fkey(similar_game_id, sort_order)
    `,
    )
    .eq('status', 'published')
    .order('sort_order', { ascending: true });

  if (error || !data || data.length === 0) {
    return NextResponse.json({ source: 'static', games: gamesCatalogue });
  }

  return NextResponse.json({ source: 'supabase', games: data });
}
