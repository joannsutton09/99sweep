import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { provisionExternalGameAccount } from '@/lib/external-game-api';
import { getLiveGameAccountBalance, isUApiConfiguredAsync } from '@/lib/uapi-client';
import { encryptSecret, decryptSecret } from '@/lib/crypto-vault';

const createAccountSchema = z.object({
  gameSlug: z.string().min(1).max(100),
  gameUsername: z.string().min(2).max(80).optional(),
});

const ALPHANUM = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
const LOWER_ALPHANUM = 'abcdefghjkmnpqrstuvwxyz23456789';

function randomChars(len: number, alphabet: string): string {
  let out = '';
  for (let i = 0; i < len; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

function generateCredentials(firstName: string) {
  const cleanFirst =
    firstName
      .trim()
      .split(/\s+/)[0]
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 12) || 'player';
  const username = `${cleanFirst}_${randomChars(5, LOWER_ALPHANUM)}`;
  const password = randomChars(9, ALPHANUM); // 8–10 char alphanumeric
  return { username, password };
}

/**
 * GET /api/game-accounts -> Returns ONLY the authenticated player's mirrored game accounts.
 * Optional ?gameSlug= filters to that single game.
 */
export async function GET(req: NextRequest) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false, accounts: [] });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const gameSlug = req.nextUrl.searchParams.get('gameSlug');
  const shouldSync = req.nextUrl.searchParams.get('sync') === '1';

  let query = supabase
    .from('player_game_accounts')
    .select(
      'id, game_slug, external_account_id, game_username, game_password, balance_snapshot, score_snapshot, status, last_synced_at, created_at',
    )
    .eq('user_id', user.id);

  if (gameSlug) {
    query = query.eq('game_slug', gameSlug);
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const siteOrigin = req.nextUrl.origin;
  const gatewayActive = shouldSync ? await isUApiConfiguredAsync(siteOrigin) : false;

  const accounts = await Promise.all(
    (data ?? []).map(async (row) => {
      let balanceSnapshot = Number(row.balance_snapshot ?? 0);
      if (shouldSync && gatewayActive) {
        const live = await getLiveGameAccountBalance(
          row.external_account_id || row.game_username,
          row.game_slug,
          siteOrigin,
        );
        if (live.ok && live.data?.data?.balance !== undefined) {
          balanceSnapshot = Number(live.data.data.balance);
          await supabase
            .from('player_game_accounts')
            .update({
              balance_snapshot: balanceSnapshot,
              last_synced_at: new Date().toISOString(),
            })
            .eq('id', row.id);
        }
      }
      return {
        ...row,
        balance_snapshot: balanceSnapshot,
        game_password: decryptSecret(row.game_password),
      };
    }),
  );

  return NextResponse.json({ configured: true, accounts });
}

/**
 * POST /api/game-accounts -> Provisions ONE unique game account per player per game.
 * Returns existing account if already created so a player never gets duplicates.
 */
export async function POST(req: NextRequest) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = createAccountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid game account payload' }, { status: 400 });
  }

  const { gameSlug } = parsed.data;

  // Enforce 1 account per player per game: return existing if found
  const { data: existing } = await supabase
    .from('player_game_accounts')
    .select(
      'id, game_slug, external_account_id, game_username, game_password, balance_snapshot, score_snapshot, status, last_synced_at',
    )
    .eq('user_id', user.id)
    .eq('game_slug', gameSlug)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({
      ok: true,
      alreadyExists: true,
      account: { ...existing, game_password: decryptSecret(existing.game_password) },
    });
  }

  const [{ data: game }, { data: profile }] = await Promise.all([
    supabase.from('games').select('id').eq('slug', gameSlug).maybeSingle(),
    supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle(),
  ]);

  const firstName =
    profile?.full_name ||
    (user.user_metadata?.full_name as string | undefined) ||
    user.email?.split('@')[0] ||
    'player';

  const generated = generateCredentials(firstName);

  // Provision upstream game account if configured for this domain
  const external = await provisionExternalGameAccount({
    userId: user.id,
    email: user.email || '',
    gameSlug,
    username: parsed.data.gameUsername || generated.username,
    password: generated.password,
    nickname: firstName,
    originOverride: req.nextUrl.origin,
  });

  const plainPassword = external?.gamePassword || generated.password;

  const { data, error } = await supabase
    .from('player_game_accounts')
    .insert({
      user_id: user.id,
      game_id: game?.id ?? null,
      game_slug: gameSlug,
      external_account_id: external?.externalAccountId ?? null,
      game_username: external?.gameUsername || parsed.data.gameUsername || generated.username,
      game_password: encryptSecret(plainPassword),
      balance_snapshot: external?.balance ?? 0,
      last_synced_at: new Date().toISOString(),
    })
    .select(
      'id, game_slug, external_account_id, game_username, game_password, balance_snapshot, score_snapshot, status, last_synced_at',
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    account: { ...data, game_password: plainPassword },
  });
}
