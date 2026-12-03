import { NextResponse, type NextRequest } from 'next/server';
import {
  getUapiGameCatalog,
  getUapiPlayerUrl,
  isUapiConfigured,
  SLUG_TO_UAPI_CODE,
} from '@/lib/uapi';
import { uapiErrorResponse } from '@/lib/uapi-route';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ gameCode: string }> },
) {
  const { gameCode: rawParam } = await context.params;
  const gameCode = SLUG_TO_UAPI_CODE[rawParam.toLowerCase()] ?? rawParam.toUpperCase();

  if (!isUapiConfigured()) {
    return NextResponse.json({
      success: true,
      source: 'local_fallback',
      game_code: gameCode,
      player_game_url: null,
      catalog: [],
    });
  }

  try {
    const [playerUrlRes, catalogRes] = await Promise.allSettled([
      getUapiPlayerUrl(gameCode),
      getUapiGameCatalog(gameCode),
    ]);

    if (playerUrlRes.status === 'rejected' && catalogRes.status === 'rejected') {
      return uapiErrorResponse(playerUrlRes.reason);
    }

    return NextResponse.json({
      success: true,
      source: 'uapi',
      game_code: gameCode,
      game_name: playerUrlRes.status === 'fulfilled' ? playerUrlRes.value.game_name : undefined,
      player_game_url:
        playerUrlRes.status === 'fulfilled' ? playerUrlRes.value.player_game_url : null,
      catalog: catalogRes.status === 'fulfilled' ? catalogRes.value.data : [],
    });
  } catch (err) {
    return uapiErrorResponse(err);
  }
}
