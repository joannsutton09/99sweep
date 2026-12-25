import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  getGameDownloadCode,
  getPlayerGameUrl,
  isUApiConfigured,
} from '@/lib/uapi-client';

export async function GET(req: NextRequest) {
  const gameSlug = req.nextUrl.searchParams.get('gameSlug')?.trim();
  if (!gameSlug) {
    return NextResponse.json({ error: 'gameSlug is required' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  if (!isUApiConfigured()) {
    return NextResponse.json({ configured: false, playerGameUrl: null, downloadCode: null });
  }

  const [urlRes, codeRes] = await Promise.all([
    getPlayerGameUrl(gameSlug),
    getGameDownloadCode(gameSlug),
  ]);

  return NextResponse.json({
    configured: true,
    playerGameUrl: urlRes.ok ? urlRes.data?.player_game_url ?? null : null,
    downloadCode: codeRes.ok ? codeRes.data?.download_code ?? null : null,
  });
}
