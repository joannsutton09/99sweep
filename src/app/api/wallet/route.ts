import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({
      configured: false,
      goldCoins: 500,
      sweepsCoins: 5,
      sweepsCoinsUnplayed: 5,
      sweepsCoinsRedeemable: 0,
      minRedemptionSc: 20.0,
      playthroughRequired: '1x',
      ledger: [],
    });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: wallet } = await supabase
    .from('wallets')
    .select('id, gold_coins, sweeps_coins, sweeps_coins_unplayed, sweeps_coins_redeemable')
    .eq('user_id', user.id)
    .maybeSingle();

  const ledgerRes = wallet?.id
    ? await supabase
        .from('ledger_entries')
        .select('id, currency, amount, balance_after, reason, reference_id, created_at')
        .eq('wallet_id', wallet.id)
        .order('created_at', { ascending: false })
        .limit(50)
    : { data: [] };

  return NextResponse.json({
    configured: true,
    goldCoins: Number(wallet?.gold_coins ?? 500),
    sweepsCoins: Number(wallet?.sweeps_coins ?? 5),
    sweepsCoinsUnplayed: Number(wallet?.sweeps_coins_unplayed ?? 5),
    sweepsCoinsRedeemable: Number(wallet?.sweeps_coins_redeemable ?? 0),
    minRedemptionSc: 20.0,
    playthroughRequired: '1x',
    ledger: (ledgerRes.data ?? []).map((entry) => ({
      id: entry.id,
      currency: entry.currency,
      amount: Number(entry.amount),
      balanceAfter: Number(entry.balance_after),
      reason: entry.reason,
      referenceId: entry.reference_id,
      createdAt: entry.created_at,
    })),
  });
}
