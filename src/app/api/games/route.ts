import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { gamesCatalogue } from '@/content/games-data';
import type { GameItem } from '@/components/game/game-card';
import {
  isUApiConfiguredAsync,
  listUApiGames,
  resolveUApiGameCode,
} from '@/lib/uapi-client';

/**
 * GET /api/games ->
 * - When Gateway API is configured for this domain: returns ONLY the active games
 *   allowed by the API, enriched with descriptions/specs/cover art.
 * - When Gateway API is NOT configured: returns Supabase published games or default static gamesCatalogue.
 */
export async function GET(req: NextRequest) {
  const siteOrigin = req.nextUrl.origin;

  if (await isUApiConfiguredAsync(siteOrigin)) {
    const apiRes = await listUApiGames(siteOrigin);
    if (apiRes.ok && Array.isArray(apiRes.data?.data)) {
      const activeApiGames = apiRes.data.data.filter(
        (g) => String(g.status || '').toLowerCase() === 'active',
      );

      const mapped: GameItem[] = activeApiGames.map((apiGame) => {
        const localMatch = gamesCatalogue.find(
          (local) => resolveUApiGameCode(local.slug) === apiGame.code.toUpperCase(),
        );
        if (localMatch) {
          return {
            ...localMatch,
            title: apiGame.name || localMatch.title,
          };
        }

        const slug = apiGame.code.toLowerCase().replace(/_/g, '-');
        return {
          slug,
          title: apiGame.name,
          description: `Play ${apiGame.name} (${apiGame.category || 'Slots & Fish'}) with instant account creation and fast redemptions.`,
          logo: apiGame.logo_url || '/images/games/game-vault.webp',
          logoAlt: `${apiGame.name} logo`,
          tileBg: '#1b1145',
        };
      });

      return NextResponse.json(
        { source: 'gateway', games: mapped },
        { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120' } },
      );
    }
  }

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
