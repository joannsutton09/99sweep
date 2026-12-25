import crypto from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  isUApiConfiguredAsync,
  transferInUApiWallet,
  transferOutUApiWallet,
} from '@/lib/uapi-client';

const MIN_TRANSFER_AMOUNT = 5;

const transferSchema = z.object({
  gameSlug: z.string().min(1).max(100),
  direction: z.enum(['wallet_to_game', 'game_to_wallet']),
  amount: z.number().finite().min(MIN_TRANSFER_AMOUNT, `Minimum transfer is ${MIN_TRANSFER_AMOUNT}.`),
});

/**
 * POST /api/wallet/transfer -> Transfers credits between player's wallet and their game account.
 * Strictly scoped to auth.uid() = user_id with minimum 5 validation.
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = transferSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Invalid transfer request.' },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false, ok: false, error: 'Database not configured.' }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { gameSlug, direction, amount } = parsed.data;

  const [walletRes, accountRes] = await Promise.all([
    supabase
      .from('wallets')
      .select('id, sweeps_coins, sweeps_coins_unplayed, sweeps_coins_redeemable')
      .eq('user_id', user.id)
      .maybeSingle(),
    supabase
      .from('player_game_accounts')
      .select('id, external_account_id, game_username, balance_snapshot')
      .eq('user_id', user.id)
      .eq('game_slug', gameSlug)
      .maybeSingle(),
  ]);

  const wallet = walletRes.data;
  const account = accountRes.data;

  if (!wallet) {
    return NextResponse.json({ ok: false, error: 'Wallet not found.' }, { status: 404 });
  }
  if (!account) {
    return NextResponse.json({ ok: false, error: 'Game account not found.' }, { status: 404 });
  }

  const walletSc = Number(wallet.sweeps_coins);
  const walletUnplayed = Number(wallet.sweeps_coins_unplayed);
  const walletRedeemable = Number(wallet.sweeps_coins_redeemable);
  const gameBalance = Number(account.balance_snapshot);

  if (direction === 'wallet_to_game') {
    if (walletSc < amount) {
      return NextResponse.json(
        { ok: false, error: `Insufficient wallet balance (${walletSc.toFixed(2)} available).` },
        { status: 400 },
      );
    }

    const newWalletSc = Number((walletSc - amount).toFixed(2));
    const deductFromUnplayed = Math.min(walletUnplayed, amount);
    const newUnplayed = Number((walletUnplayed - deductFromUnplayed).toFixed(2));
    const newRedeemable = Number(
      Math.max(0, walletRedeemable - (amount - deductFromUnplayed)).toFixed(2),
    );
    const siteOrigin = req.nextUrl.origin;
    let newGameBalance = Number((gameBalance + amount).toFixed(2));
    if (await isUApiConfiguredAsync(siteOrigin)) {
      const uapiRes = await transferInUApiWallet({
        gameCodeOrSlug: gameSlug,
        account: account.external_account_id || account.game_username,
        credits: amount,
        type: 'transfer_in',
        notes: `99S wallet_to_game (${user.id.slice(0, 8)})`,
        idempotencyKey: crypto.randomUUID(),
        originOverride: siteOrigin,
      });
      if (!uapiRes.ok) {
        return NextResponse.json(
          { ok: false, error: uapiRes.error || 'Upstream game deposit failed.' },
          { status: uapiRes.status >= 400 ? uapiRes.status : 502 },
        );
      }
      if (uapiRes.data?.data?.account_balance !== undefined) {
        newGameBalance = Number(uapiRes.data.data.account_balance);
      }
    }

    await Promise.all([
      supabase
        .from('wallets')
        .update({
          sweeps_coins: newWalletSc,
          sweeps_coins_unplayed: newUnplayed,
          sweeps_coins_redeemable: newRedeemable,
          updated_at: new Date().toISOString(),
        })
        .eq('id', wallet.id),
      supabase
        .from('player_game_accounts')
        .update({
          balance_snapshot: newGameBalance,
          last_synced_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', account.id),
      supabase.from('ledger_entries').insert({
        wallet_id: wallet.id,
        currency: 'SC',
        amount: -amount,
        balance_after: newWalletSc,
        reason: 'wallet_to_game',
        reference_id: gameSlug,
      }),
    ]);

    return NextResponse.json({
      ok: true,
      walletBalance: newWalletSc,
      gameBalance: newGameBalance,
    });
  }

  // game_to_wallet
  if (gameBalance < amount) {
    return NextResponse.json(
      { ok: false, error: `Insufficient game credits (${gameBalance.toFixed(2)} available).` },
      { status: 400 },
    );
  }

  const siteOrigin = req.nextUrl.origin;
  let newGameBalance = Number((gameBalance - amount).toFixed(2));
  if (await isUApiConfiguredAsync(siteOrigin)) {
    const uapiRes = await transferOutUApiWallet({
      gameCodeOrSlug: gameSlug,
      account: account.external_account_id || account.game_username,
      credits: amount,
      idempotencyKey: crypto.randomUUID(),
      originOverride: siteOrigin,
    });
    if (!uapiRes.ok) {
      return NextResponse.json(
        { ok: false, error: uapiRes.error || 'Upstream game withdrawal failed.' },
        { status: uapiRes.status >= 400 ? uapiRes.status : 502 },
      );
    }
    if (uapiRes.data?.data?.account_balance !== undefined) {
      newGameBalance = Number(uapiRes.data.data.account_balance);
    }
  }

  const newWalletSc = Number((walletSc + amount).toFixed(2));
  const newRedeemable = Number((walletRedeemable + amount).toFixed(2));

  await Promise.all([
    supabase
      .from('player_game_accounts')
      .update({
        balance_snapshot: newGameBalance,
        last_synced_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', account.id),
    supabase
      .from('wallets')
      .update({
        sweeps_coins: newWalletSc,
        sweeps_coins_redeemable: newRedeemable,
        updated_at: new Date().toISOString(),
      })
      .eq('id', wallet.id),
    supabase.from('ledger_entries').insert({
      wallet_id: wallet.id,
      currency: 'SC',
      amount,
      balance_after: newWalletSc,
      reason: 'game_to_wallet',
      reference_id: gameSlug,
    }),
  ]);

  return NextResponse.json({
    ok: true,
    walletBalance: newWalletSc,
    gameBalance: newGameBalance,
  });
}
