import { createSupabaseAdminClient } from '@/lib/supabase/admin';

/**
 * Idempotently settles a pending payment_transaction and credits the player's wallet.
 * Safe to call from both /api/payments/verify (redirect return) and /api/webhooks/taptapup.
 */
export async function settlePaymentTransaction(params: {
  txId?: string;
  merchantReference?: string;
  token?: string;
  orderId?: string;
  providerTxId?: string;
  settledAmount?: number;
}) {
  const admin = createSupabaseAdminClient();
  if (!admin) return { ok: false, error: 'Database not configured.' };

  let tx: Record<string, unknown> | null = null;
  if (params.txId) {
    const { data } = await admin
      .from('payment_transactions')
      .select('*')
      .eq('id', params.txId)
      .maybeSingle();
    tx = data;
  } else if (params.merchantReference) {
    const { data } = await admin
      .from('payment_transactions')
      .select('*')
      .contains('metadata', { merchantReference: params.merchantReference })
      .maybeSingle();
    tx = data;
  } else if (params.token) {
    const { data } = await admin
      .from('payment_transactions')
      .select('*')
      .contains('metadata', { token: params.token })
      .maybeSingle();
    tx = data;
  }

  if (!tx) {
    return { ok: false, notFound: true, error: 'Transaction not found.' };
  }

  if (tx.status === 'completed') {
    const alreadyCredited =
      Number(tx.gold_coins_credited ?? 0) + Number(tx.sweeps_coins_bonus ?? 0);
    return { ok: true, alreadySettled: true, creditedCredits: alreadyCredited, txId: String(tx.id) };
  }

  const txId = String(tx.id);
  const userId = String(tx.user_id);
  const depositCredits = Number(tx.gold_coins_credited ?? tx.amount_usd ?? 0);
  const bonusCredits = Number(tx.sweeps_coins_bonus ?? 0);
  const totalCredits = Number((depositCredits + bonusCredits).toFixed(2));
  const prevMeta = (tx.metadata as Record<string, unknown> | null) ?? {};

  // Atomic conditional update: only transition from non-completed -> completed once
  const { data: updated } = await admin
    .from('payment_transactions')
    .update({
      status: 'completed',
      metadata: {
        ...prevMeta,
        ...(params.orderId ? { uapiOrderId: params.orderId } : {}),
        ...(params.providerTxId ? { providerTxId: params.providerTxId } : {}),
        ...(params.settledAmount !== undefined ? { settledAmount: params.settledAmount } : {}),
        settledAt: new Date().toISOString(),
      },
      updated_at: new Date().toISOString(),
    })
    .eq('id', txId)
    .neq('status', 'completed')
    .select('id')
    .maybeSingle();

  if (!updated) {
    return { ok: true, alreadySettled: true, creditedCredits: totalCredits, txId };
  }

  const { data: wallet } = await admin
    .from('wallets')
    .select('id, sweeps_coins, sweeps_coins_unplayed')
    .eq('user_id', userId)
    .maybeSingle();

  if (wallet) {
    const nextSc = Number((Number(wallet.sweeps_coins) + totalCredits).toFixed(2));
    const nextUnplayed = Number((Number(wallet.sweeps_coins_unplayed) + totalCredits).toFixed(2));
    const bundleNote = String(prevMeta.bundleNote || 'Deposit');

    await Promise.all([
      admin
        .from('wallets')
        .update({
          sweeps_coins: nextSc,
          sweeps_coins_unplayed: nextUnplayed,
          updated_at: new Date().toISOString(),
        })
        .eq('id', wallet.id),
      admin.from('ledger_entries').insert({
        wallet_id: wallet.id,
        currency: 'SC',
        amount: totalCredits,
        balance_after: nextSc,
        reason: 'payment_deposit',
        reference_id: `${bundleNote} (${txId})`,
      }),
    ]);
  }

  // Trigger referral bonus if player was referred and deposit is within affiliate_settings window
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
  const amt = Number(tx.amount_usd ?? depositCredits);

  if (amt >= minDep && amt <= maxDep) {
    const { data: ref } = await admin
      .from('referrals')
      .select('id, referrer_id, status, created_at')
      .eq('referred_user_id', userId)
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
        })
        .eq('id', ref.id);

      const { data: refProfile } = await admin
        .from('profiles')
        .select('affiliate_balance')
        .eq('id', ref.referrer_id)
        .maybeSingle();

      if (refProfile) {
        const nextAffBal = Number((Number(refProfile.affiliate_balance ?? 0) + referrerBonus).toFixed(2));
        await Promise.all([
          admin
            .from('profiles')
            .update({ affiliate_balance: nextAffBal })
            .eq('id', ref.referrer_id),
          admin.from('notifications').insert({
            user_id: ref.referrer_id,
            audience: 'player',
            title: `Affiliate Bonus Earned (+${referrerBonus.toFixed(2)} Credits)`,
            body: 'Your referred player made a qualifying deposit. Withdraw it to your wallet from the Affiliate Dashboard.',
            link: '/affiliates',
          }),
        ]);
      }

      if (referredBonus > 0 && wallet) {
        const { data: freshW } = await admin
          .from('wallets')
          .select('sweeps_coins, sweeps_coins_unplayed')
          .eq('id', wallet.id)
          .single();
        if (freshW) {
          const nextPlayerSc = Number((Number(freshW.sweeps_coins) + referredBonus).toFixed(2));
          const nextPlayerUnplayed = Number(
            (Number(freshW.sweeps_coins_unplayed) + referredBonus).toFixed(2),
          );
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

  return { ok: true, alreadySettled: false, creditedCredits: totalCredits, txId };
}
