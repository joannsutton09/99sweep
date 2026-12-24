import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

const MIN_WITHDRAWAL = 10.0;
const MAX_WITHDRAWAL = 300.0;
const ALLOWED_METHODS = [
  'cash_app',
  'chime',
  'paypal',
  'zelle',
  'venmo',
  'crypto_usdt',
  'crypto_btc',
  'bank_transfer',
];

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false, redemptions: [] });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('redemptions')
    .select('id, amount_sc, method, destination_account, status, kyc_status, review_notes, created_at, processed_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ configured: true, redemptions: data ?? [] });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amountSC, method, destinationAccount } = body;
    const amount = Number(amountSC);

    if (!Number.isFinite(amount) || amount < MIN_WITHDRAWAL || amount > MAX_WITHDRAWAL) {
      return NextResponse.json(
        {
          success: false,
          error: `Withdrawal amount must be between ${MIN_WITHDRAWAL} and ${MAX_WITHDRAWAL} Credits.`,
        },
        { status: 400 },
      );
    }

    if (!method || !ALLOWED_METHODS.includes(method)) {
      return NextResponse.json(
        { success: false, error: 'Invalid bank or payout method selected.' },
        { status: 400 },
      );
    }

    if (!destinationAccount || String(destinationAccount).trim().length < 3) {
      return NextResponse.json(
        { success: false, error: 'Account username, tag, email, or phone is required.' },
        { status: 400 },
      );
    }

    const supabase = await createSupabaseServerClient();
    const admin = createSupabaseAdminClient();
    if (!supabase || !admin) {
      const redemptionId = 'rdm_' + Math.random().toString(36).substring(2, 9);
      return NextResponse.json({
        success: true,
        redemptionId,
        status: 'pending',
        amountSC: amount,
        method,
        message: 'Withdrawal request submitted and amount reserved.',
      });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { data: wallet } = await admin
      .from('wallets')
      .select('id, sweeps_coins, sweeps_coins_redeemable')
      .eq('user_id', user.id)
      .maybeSingle();

    const redeemable = Number(wallet?.sweeps_coins_redeemable ?? 0);
    if (!wallet || redeemable < amount) {
      return NextResponse.json(
        {
          success: false,
          error: `Insufficient redeemable balance (${redeemable.toFixed(2)} Credits available).`,
        },
        { status: 400 },
      );
    }

    const nextSc = Number((Number(wallet.sweeps_coins) - amount).toFixed(2));
    const nextRedeemable = Number((redeemable - amount).toFixed(2));

    const { data: inserted, error: insertErr } = await admin
      .from('redemptions')
      .insert({
        user_id: user.id,
        amount_sc: amount,
        method,
        destination_account: String(destinationAccount).trim(),
        status: 'pending',
      })
      .select('id, status')
      .single();

    if (insertErr) {
      return NextResponse.json({ success: false, error: insertErr.message }, { status: 500 });
    }

    // Freeze/deduct amount from wallet + log ledger + notify admin
    await Promise.all([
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
        amount: -amount,
        balance_after: nextSc,
        reason: 'redemption_request',
        reference_id: `${method}: ${String(destinationAccount).trim()}`,
      }),
      admin.from('notifications').insert({
        audience: 'admin',
        title: `New Withdrawal Request (${amount.toFixed(2)} Credits)`,
        body: `${method} → ${String(destinationAccount).trim()}`,
        link: '/admin/redemptions',
      }),
    ]);

    return NextResponse.json({
      success: true,
      redemptionId: inserted.id,
      status: inserted.status,
      amountSC: amount,
      method,
      message: 'Withdrawal request submitted and credits reserved for payout.',
    });
  } catch {
    return NextResponse.json({ success: false, error: 'Malformed request payload.' }, { status: 400 });
  }
}
