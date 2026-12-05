import { NextResponse } from 'next/server';
import { env } from '@/config/env';
import { isUapiConfigured, listUapiGames, uapiRequest } from '@/lib/uapi';
import {
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
  supabaseAdminRest,
} from '@/lib/supabase';

export async function GET() {
  const uapiStatus: {
    configured: boolean;
    connected: boolean;
    origin?: string;
    gamesCount?: number;
    error?: string;
  } = {
    configured: isUapiConfigured(),
    connected: false,
    origin: env.UAPI_ORIGIN || env.NEXT_PUBLIC_SITE_URL,
  };

  if (uapiStatus.configured) {
    try {
      await uapiRequest('GET', '/api/v1/ping');
      const games = await listUapiGames();
      uapiStatus.connected = true;
      uapiStatus.gamesCount = Array.isArray(games.data) ? games.data.length : 0;
    } catch (err) {
      const e = err as Error & { code?: string };
      uapiStatus.error = e.code ? `${e.code}: ${e.message}` : e.message;
    }
  } else {
    uapiStatus.error = 'UAPI_BASE_URL or UAPI_API_KEY is not set.';
  }

  const supabaseStatus: {
    configured: boolean;
    adminConfigured: boolean;
    connected: boolean;
    error?: string;
  } = {
    configured: isSupabaseConfigured(),
    adminConfigured: isSupabaseAdminConfigured(),
    connected: false,
  };

  if (supabaseStatus.configured) {
    try {
      const restCheck = await supabaseAdminRest('/profiles?select=id&limit=1');
      if (restCheck.ok) {
        supabaseStatus.connected = true;
      } else {
        supabaseStatus.error = `Supabase REST returned HTTP ${restCheck.status} (ensure migrations are applied).`;
      }
    } catch (err) {
      supabaseStatus.error = (err as Error).message;
    }
  } else {
    supabaseStatus.error = 'NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY is not set.';
  }

  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    uapi: uapiStatus,
    supabase: supabaseStatus,
  });
}
