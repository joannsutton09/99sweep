import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

const MIN_AFFILIATE_WITHDRAW = 5;

const withdrawSchema = z.object({
  amount: z.number().finite().min(MIN_AFFILIATE_WITHDRAW, `Minimum withdraw to wallet is ${MIN_AFFILIATE_WITHDRAW} Credits.`),
});

/**
 * POST /api/referrals/withdraw -> Moves earned affiliate bonus from profiles.affiliate_balance
 * into the player's main wallet (playable & redeemable) and logs referral_bonus in ledger_entries.
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = withdrawSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Invalid withdraw amount.' },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();
  if (!supabase || !admin) {
    return NextResponse.json({ ok: true, configured: false });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const amount = Number(parsed.data.amount.toFixed(2));

  const [{ data: profile }, { data: wallet }] = await Promise.all([
    admin
      .from('profiles')
      .select('affiliate_balance, affiliate_withdrawn_total')
      .eq('id', user.id)
      .maybeSingle(),
    admin
      .from('wallets')
      .select('id, sweeps_coins, sweeps_coins_redeemable')
      .eq('user_id', user.id)
      .maybeSingle(),
  ]);

  const currentAff = Number(profile?.affiliate_balance ?? 0);
  if (currentAff < amount) {
    return NextResponse.json(
      { ok: false, error: `Insufficient affiliate balance (${currentAff.toFixed(2)} Credits available).` },
      { status: 400 },
    );
  }

  if (!wallet) {
    return NextResponse.json({ ok: false, error: 'Wallet not found.' }, { status: 404 });
  }

  const nextAff = Number((currentAff - amount).toFixed(2));
  const nextWithdrawn = Number((Number(profile?.affiliate_withdrawn_total ?? 0) + amount).toFixed(2));
  const nextSc = Number((Number(wallet.sweeps_coins) + amount).toFixed(2));
  const nextRedeemable = Number((Number(wallet.sweeps_coins_redeemable) + amount).toFixed(2));

  await Promise.all([
    admin
      .from('profiles')
      .update({
        affiliate_balance: nextAff,
        affiliate_withdrawn_total: nextWithdrawn,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id),
    admin
      .from('wallets')
      .update({
        sweeps_coins: nextSc,
        sweeps_coins_redeemable: nextRedeemable,
        updated_at: new Date().toISOString(),
      })
      .eq('id', wallet.id),
    admin.from('ledger_entries').insert({
      wallet_id: wallet.id,
      currency: 'SC',
      amount,
      balance_after: nextSc,
      reason: 'referral_bonus',
      reference_id: 'affiliate_withdraw_to_wallet',
    }),
  ]);

  return NextResponse.json({
    ok: true,
    affiliateBalance: nextAff,
    affiliateWithdrawnTotal: nextWithdrawn,
    walletBalance: nextSc,
  });
}
