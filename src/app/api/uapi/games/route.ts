import { NextResponse } from 'next/server';
import { gamesCatalogue } from '@/content/games-data';
import {
  isUapiConfigured,
  listUapiGames,
  SLUG_TO_UAPI_CODE,
  UAPI_CODE_TO_SLUG,
} from '@/lib/uapi';
import { uapiErrorResponse } from '@/lib/uapi-route';

export async function GET() {
  if (!isUapiConfigured()) {
    const fallback = gamesCatalogue.map((g, idx) => ({
      id: idx + 1,
      code: SLUG_TO_UAPI_CODE[g.slug] ?? g.slug.toUpperCase().replace(/-/g, '_'),
      slug: g.slug,
      name: g.title,
      description: g.description,
      logo_url: g.logo,
      tileBg: g.tileBg,
      status: 'active',
    }));
    return NextResponse.json({
      success: true,
      source: 'local_fallback',
      data: fallback,
      total: fallback.length,
    });
  }

  try {
    const res = await listUapiGames();
    const enriched = (res.data ?? []).map((g) => ({
      ...g,
      slug: UAPI_CODE_TO_SLUG[g.code] ?? g.code.toLowerCase().replace(/_/g, '-'),
    }));
    return NextResponse.json(
      {
        success: true,
        source: 'uapi',
        data: enriched,
        total: res.total ?? enriched.length,
        timestamp: res.timestamp,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      },
    );
  } catch (err) {
    return uapiErrorResponse(err);
  }
}
