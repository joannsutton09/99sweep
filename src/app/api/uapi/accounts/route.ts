import { NextResponse, type NextRequest } from 'next/server';
import { randomInt } from 'node:crypto';
import { z } from 'zod';
import {
  createUapiGameAccount,
  getUapiGameAccount,
  getUapiPlayerUrl,
  isUapiConfigured,
  listUapiGameAccounts,
  SLUG_TO_UAPI_CODE,
  UAPI_CODE_TO_SLUG,
} from '@/lib/uapi';
import { uapiErrorResponse } from '@/lib/uapi-route';
import { getAuthenticatedSupabaseUser, isSupabaseConfigured, supabaseAdminRest } from '@/lib/supabase';
import { requirePlayerAuth, unauthorizedResponse } from '@/lib/auth-guard';

interface DbGameAccount {
  id: string;
  user_id: string;
  game_code: string;
  game_slug: string;
  account_id: string | null;
  game_username: string;
  game_password: string;
  player_game_url: string | null;
  balance: number;
  status: string;
}

function generatePlayerUsername(firstNameRaw: string): string {
  const cleaned =
    firstNameRaw
      .trim()
      .split(/\s+/)[0]
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 12) || 'player';
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let suffix = '';
  for (let i = 0; i < 5; i += 1) {
    suffix += chars[randomInt(chars.length)];
  }
  return `${cleaned}${suffix}`.slice(0, 20);
}

function generatePlayerPassword(length: number = 9): string {
  const len = Math.min(10, Math.max(8, length));
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const all = upper + lower + digits;

  const chars = [
    upper[randomInt(upper.length)],
    lower[randomInt(lower.length)],
    digits[randomInt(digits.length)],
  ];
  for (let i = chars.length; i < len; i += 1) {
    chars.push(all[randomInt(all.length)]);
  }
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

const createSchema = z.object({
  game_code: z.string().trim().min(1),
  first_name: z.string().trim().optional(),
  existing_username: z.string().trim().optional(),
});

export async function GET(request: NextRequest) {
  const playerAuth = await requirePlayerAuth();
  if (!playerAuth) return unauthorizedResponse();

  const rawCode = request.nextUrl.searchParams.get('game_code') || '';
  const username = request.nextUrl.searchParams.get('username') || '';
  const firstName = request.nextUrl.searchParams.get('first_name') || '';
  if (!rawCode) {
    return NextResponse.json({ success: false, error: 'game_code is required' }, { status: 422 });
  }

  const gameCode = SLUG_TO_UAPI_CODE[rawCode.toLowerCase()] ?? rawCode.toUpperCase();
  const auth = await getAuthenticatedSupabaseUser();

  // 1. Check Supabase game_accounts table first for authenticated user
  if (auth && isSupabaseConfigured()) {
    const dbRes = await supabaseAdminRest<DbGameAccount[]>(
      `/game_accounts?user_id=eq.${encodeURIComponent(auth.user.id)}&game_code=eq.${encodeURIComponent(gameCode)}&limit=1`,
    );
    const dbAcc = Array.isArray(dbRes.data) ? dbRes.data[0] : undefined;
    if (dbAcc) {
      return NextResponse.json({
        success: true,
        source: 'supabase',
        data: {
          account_id: dbAcc.account_id || dbAcc.id,
          game_code: dbAcc.game_code,
          game_username: dbAcc.game_username,
          game_password: dbAcc.game_password,
          balance: Number(dbAcc.balance ?? 0),
          status: dbAcc.status,
          player_game_url: dbAcc.player_game_url || '',
        },
      });
    }
  }

  if (!isUapiConfigured()) {
    return NextResponse.json({ success: true, source: 'local_fallback', data: null });
  }

  try {
    const urlRes = await getUapiPlayerUrl(gameCode).catch(() => null);
    if (username) {
      const single = await getUapiGameAccount(username).catch(() => null);
      if (single?.data) {
        return NextResponse.json({
          success: true,
          source: 'uapi',
          data: {
            ...single.data,
            player_game_url: single.data.player_game_url || urlRes?.player_game_url,
          },
        });
      }
    }

    const searchPrefix = firstName
      .trim()
      .split(/\s+/)[0]
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 12);
    const list = await listUapiGameAccounts({
      game_code: gameCode,
      search: username || searchPrefix || undefined,
      per_page: 5,
    });
    const found = list.data?.[0];
    if (found?.game_username) {
      const full = await getUapiGameAccount(found.game_username).catch(() => null);
      const merged = full?.data ?? found;
      return NextResponse.json({
        success: true,
        source: 'uapi',
        data: {
          ...merged,
          player_game_url: merged.player_game_url || urlRes?.player_game_url,
        },
      });
    }
    return NextResponse.json({ success: true, source: 'uapi', data: null });
  } catch (err) {
    return uapiErrorResponse(err);
  }
}

export async function POST(request: NextRequest) {
  const playerAuth = await requirePlayerAuth();
  if (!playerAuth) return unauthorizedResponse();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 422 },
    );
  }

  const gameCode =
    SLUG_TO_UAPI_CODE[parsed.data.game_code.toLowerCase()] ??
    parsed.data.game_code.toUpperCase();
  const gameSlug = UAPI_CODE_TO_SLUG[gameCode] ?? gameCode.toLowerCase().replace(/_/g, '-');

  const auth = await getAuthenticatedSupabaseUser();
  const metaName =
    typeof auth?.user?.user_metadata?.full_name === 'string'
      ? auth.user.user_metadata.full_name
      : undefined;
  const firstName = parsed.data.first_name || metaName || 'Player';

  // Enforce 1 account per user per game in Supabase if authenticated
  if (auth && isSupabaseConfigured()) {
    const existingDb = await supabaseAdminRest<DbGameAccount[]>(
      `/game_accounts?user_id=eq.${encodeURIComponent(auth.user.id)}&game_code=eq.${encodeURIComponent(gameCode)}&limit=1`,
    );
    const dbAcc = Array.isArray(existingDb.data) ? existingDb.data[0] : undefined;
    if (dbAcc) {
      return NextResponse.json({
        success: true,
        alreadyExists: true,
        data: {
          account_id: dbAcc.account_id || dbAcc.id,
          game_code: dbAcc.game_code,
          game_username: dbAcc.game_username,
          game_password: dbAcc.game_password,
          balance: Number(dbAcc.balance ?? 0),
          status: dbAcc.status,
          player_game_url: dbAcc.player_game_url || '',
        },
      });
    }
  }

  if (!isUapiConfigured()) {
    return NextResponse.json(
      {
        success: false,
        error: 'GATEWAY_NOT_CONFIGURED',
        message: 'Game gateway credentials are not configured.',
      },
      { status: 503 },
    );
  }

  if (parsed.data.existing_username) {
    const existing = await getUapiGameAccount(parsed.data.existing_username).catch(() => null);
    if (existing?.data) {
      const urlRes = await getUapiPlayerUrl(gameCode).catch(() => null);
      return NextResponse.json({
        success: true,
        alreadyExists: true,
        data: {
          ...existing.data,
          player_game_url: existing.data.player_game_url || urlRes?.player_game_url,
        },
      });
    }
  }

  const username = generatePlayerUsername(firstName);
  const password = generatePlayerPassword(9);

  try {
    const created = await createUapiGameAccount({
      game_code: gameCode,
      username,
      password,
      nickname: firstName.split(/\s+/)[0]?.slice(0, 50) || 'Player',
    });

    const rawData = (created?.data ?? created) as unknown as Record<string, unknown>;
    const urlRes = !rawData?.player_game_url
      ? await getUapiPlayerUrl(gameCode).catch(() => null)
      : null;

    const finalAccount = {
      account_id: String(rawData?.account_id ?? rawData?.id ?? ''),
      game_code: String(rawData?.game_code ?? gameCode),
      game_username: String(rawData?.game_username ?? rawData?.username ?? username),
      game_password: String(rawData?.game_password ?? rawData?.password ?? password),
      balance: Number(rawData?.balance ?? 0),
      status: String(rawData?.status ?? 'active'),
      player_game_url:
        (typeof rawData?.player_game_url === 'string' && rawData.player_game_url) ||
        urlRes?.player_game_url ||
        '',
    };

    // Persist in Supabase game_accounts for the authenticated player
    if (auth && isSupabaseConfigured()) {
      await supabaseAdminRest('/game_accounts', {
        method: 'POST',
        prefer: 'resolution=ignore-duplicates',
        body: {
          user_id: auth.user.id,
          game_code: finalAccount.game_code,
          game_slug: gameSlug,
          account_id: finalAccount.account_id,
          game_username: finalAccount.game_username,
          game_password: finalAccount.game_password,
          player_game_url: finalAccount.player_game_url,
          balance: finalAccount.balance,
          status: finalAccount.status,
        },
      });
    }

    return NextResponse.json(
      {
        success: true,
        message: created?.message || 'Game account created.',
        data: finalAccount,
      },
      { status: 201 },
    );
  } catch (err) {
    return uapiErrorResponse(err);
  }
}
