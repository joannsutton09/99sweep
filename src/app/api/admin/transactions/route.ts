import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/admin-auth';

const patchTxSchema = z.object({
  transactionId: z.string().uuid(),
  status: z.enum(['completed', 'failed', 'refunded']),
});

export async function GET() {
  const ctx = await requirePermission('manage_deposits');
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }
  if (!ctx.admin) {
    return NextResponse.json({ mode: 'cookie', transactions: [], ledger: [] });
  }

  const { admin } = ctx;
  const [txRes, ledgerRes] = await Promise.all([
    admin
      .from('payment_transactions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200),
    admin
      .from('ledger_entries')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200),
  ]);

  if (txRes.error) {
    return NextResponse.json({ error: txRes.error.message }, { status: 500 });
  }

  return NextResponse.json({
    mode: 'supabase',
    transactions: txRes.data ?? [],
    ledger: ledgerRes.data ?? [],
  });
}

export async function PATCH(req: NextRequest) {
  const ctx = await requirePermission('manage_deposits');
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }
  if (!ctx.admin) {
    return NextResponse.json({ ok: true, mode: 'cookie' });
  }

  const body = await req.json().catch(() => null);
  const parsed = patchTxSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid transaction update' }, { status: 400 });
  }

  const { admin } = ctx;
  const { transactionId, status } = parsed.data;

  const { data: tx } = await admin
    .from('payment_transactions')
    .select('*')
    .eq('id', transactionId)
    .maybeSingle();

  if (!tx) {
    return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
  }

  const { error: updateErr } = await admin
    .from('payment_transactions')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', transactionId);

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 500 });
  }

  // If approving a non-completed deposit, credit wallet + trigger qualifying referral reward
  if (status === 'completed' && tx.status !== 'completed') {
    const { data: wallet } = await admin
      .from('wallets')
      .select('id, gold_coins, sweeps_coins, sweeps_coins_unplayed')
      .eq('user_id', tx.user_id)
      .maybeSingle();

    if (wallet) {
      const nextGc = Number(wallet.gold_coins) + Number(tx.gold_coins_credited ?? 0);
      const nextSc = Number(wallet.sweeps_coins) + Number(tx.sweeps_coins_bonus ?? 0);
      const nextUnplayed = Number(wallet.sweeps_coins_unplayed) + Number(tx.sweeps_coins_bonus ?? 0);

      await admin
        .from('wallets')
        .update({
          gold_coins: nextGc,
          sweeps_coins: nextSc,
          sweeps_coins_unplayed: nextUnplayed,
          updated_at: new Date().toISOString(),
        })
        .eq('id', wallet.id);

      await admin.from('ledger_entries').insert([
        {
          wallet_id: wallet.id,
          currency: 'GC',
          amount: Number(tx.gold_coins_credited ?? 0),
          balance_after: nextGc,
          reason: 'payment_deposit',
          reference_id: tx.id,
        },
        ...(Number(tx.sweeps_coins_bonus ?? 0) > 0
          ? [
              {
                wallet_id: wallet.id,
                currency: 'SC',
                amount: Number(tx.sweeps_coins_bonus),
                balance_after: nextSc,
                reason: 'free_sc_bonus',
                reference_id: tx.id,
              },
            ]
          : []),
      ]);
    }

    // Check dynamic affiliate_settings + 14-day validity window
    const { data: affSettings } = await admin
      .from('affiliate_settings')
      .select('referrer_bonus, referred_bonus, min_deposit, max_deposit, valid_days')
      .eq('id', 1)
      .maybeSingle();

    const minDep = Number(affSettings?.min_deposit ?? 10);
    const maxDep = Number(affSettings?.max_deposit ?? 500);
    const referrerBonus = Number(affSettings?.referrer_bonus ?? 10);
    const referredBonus = Number(affSettings?.referred_bonus ?? 10);
    const validDays = Number(affSettings?.valid_days ?? 14);
    const amt = Number(tx.amount_usd);

    if (amt >= minDep && amt <= maxDep) {
      const { data: ref } = await admin
        .from('referrals')
        .select('id, referrer_id, status, created_at')
        .eq('referred_user_id', tx.user_id)
        .eq('status', 'pending_deposit')
        .maybeSingle();

      const ageDays = ref?.created_at
        ? (Date.now() - new Date(ref.created_at).getTime()) / (1000 * 60 * 60 * 24)
        : 999;

      if (ref && ageDays <= validDays) {
        await admin
          .from('referrals')
          .update({
            deposit_made: true,
            qualifying_deposit_usd: amt,
            reward_amount: referrerBonus,
            status: 'rewarded',
            rewarded_at: new Date().toISOString(),
          })
          .eq('id', ref.id);

        // Credit referrer's affiliate escrow balance (withdrawable to wallet from Affiliate Dashboard)
        const { data: refProfile } = await admin
          .from('profiles')
          .select('affiliate_balance')
          .eq('id', ref.referrer_id)
          .maybeSingle();

        const nextAffBal = Number((Number(refProfile?.affiliate_balance ?? 0) + referrerBonus).toFixed(2));
        await Promise.all([
          admin
            .from('profiles')
            .update({ affiliate_balance: nextAffBal, updated_at: new Date().toISOString() })
            .eq('id', ref.referrer_id),
          admin.from('notifications').insert({
            user_id: ref.referrer_id,
            audience: 'player',
            title: `Affiliate Bonus Earned (+${referrerBonus.toFixed(2)} Credits)`,
            body: `Your referred player made a qualifying deposit. Withdraw it to your wallet from the Affiliate Dashboard.`,
            link: '/affiliates',
          }),
        ]);

        // Also credit referred player's wallet bonus if > 0
        if (referredBonus > 0 && wallet) {
          const { data: freshW } = await admin
            .from('wallets')
            .select('sweeps_coins, sweeps_coins_unplayed')
            .eq('id', wallet.id)
            .single();
          if (freshW) {
            const nextPlayerSc = Number((Number(freshW.sweeps_coins) + referredBonus).toFixed(2));
            const nextPlayerUnplayed = Number((Number(freshW.sweeps_coins_unplayed) + referredBonus).toFixed(2));
            await Promise.all([
              admin
                .from('wallets')
                .update({ sweeps_coins: nextPlayerSc, sweeps_coins_unplayed: nextPlayerUnplayed })
                .eq('id', wallet.id),
              admin.from('ledger_entries').insert({
                wallet_id: wallet.id,
                currency: 'SC',
                amount: referredBonus,
                balance_after: nextPlayerSc,
                reason: 'referral_bonus',
                reference_id: ref.id,
              }),
            ]);
          }
        }
      }
    }
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const ctx = await requirePermission('manage_deposits');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!ctx.admin) return NextResponse.json({ ok: true, mode: 'cookie' });

  const body = (await req.json().catch(() => null)) as { id?: string } | null;
  const id = body?.id;
  if (!id) return NextResponse.json({ error: 'Transaction id is required' }, { status: 400 });

  const { error } = await ctx.admin.from('payment_transactions').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
