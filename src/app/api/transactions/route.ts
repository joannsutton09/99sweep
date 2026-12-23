import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { COIN_PACKAGES } from '@/lib/wallet-ledger';

const createTxSchema = z.object({
  packageId: z.string().min(1),
  gatewayProvider: z.string().min(1).max(50).default('external_gateway'),
  gatewayTxId: z.string().max(120).optional(),
});

/**
 * GET /api/transactions -> Returns ONLY the authenticated player's mirrored payment transactions & wallet.
 */
export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false, transactions: [], wallet: null });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const [txRes, walletRes] = await Promise.all([
    supabase
      .from('payment_transactions')
      .select(
        'id, package_id, gateway_provider, gateway_tx_id, amount_usd, currency, gold_coins_credited, sweeps_coins_bonus, status, created_at',
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('wallets')
      .select('id, gold_coins, sweeps_coins, sweeps_coins_unplayed, sweeps_coins_redeemable')
      .eq('user_id', user.id)
      .maybeSingle(),
  ]);

  if (txRes.error) {
    return NextResponse.json({ error: txRes.error.message }, { status: 500 });
  }

  return NextResponse.json({
    configured: true,
    transactions: txRes.data ?? [],
    wallet: walletRes.data ?? null,
  });
}

/**
 * POST /api/transactions -> Creates a pending payment transaction strictly scoped to user.id.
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
  const parsed = createTxSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid transaction payload' }, { status: 400 });
  }

  const pkg = COIN_PACKAGES.find((p) => p.id === parsed.data.packageId);
  if (!pkg) {
    return NextResponse.json({ error: 'Package not found' }, { status: 404 });
  }

  const { data: wallet } = await supabase
    .from('wallets')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle();

  const { data, error } = await supabase
    .from('payment_transactions')
    .insert({
      user_id: user.id,
      wallet_id: wallet?.id ?? null,
      package_id: pkg.id,
      gateway_provider: parsed.data.gatewayProvider,
      gateway_tx_id: parsed.data.gatewayTxId ?? null,
      amount_usd: pkg.priceUsd,
      gold_coins_credited: pkg.goldCoins,
      sweeps_coins_bonus: pkg.freeSweepsCoins,
      status: 'pending',
    })
    .select(
      'id, package_id, gateway_provider, gateway_tx_id, amount_usd, currency, gold_coins_credited, sweeps_coins_bonus, status, created_at',
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, transaction: data });
}
