import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const MIN_REDEMPTION_SC = 20.0;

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
    .select('id, amount_sc, method, destination_account, status, kyc_status, created_at, processed_at')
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

    if (!amountSC || Number(amountSC) < MIN_REDEMPTION_SC) {
      return NextResponse.json(
        {
          success: false,
          error: `Minimum redemption threshold is ${MIN_REDEMPTION_SC.toFixed(2)} Sweeps Coins.`,
        },
        { status: 400 },
      );
    }

    if (!method || !['cash_app', 'crypto_usdt', 'crypto_btc', 'bank_transfer'].includes(method)) {
      return NextResponse.json(
        { success: false, error: 'Invalid redemption method selected.' },
        { status: 400 },
      );
    }

    if (!destinationAccount || String(destinationAccount).trim().length < 3) {
      return NextResponse.json(
        { success: false, error: 'Destination account/address is required.' },
        { status: 400 },
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      const redemptionId = 'rdm_' + Math.random().toString(36).substring(2, 9);
      return NextResponse.json({
        success: true,
        redemptionId,
        status: 'pending',
        amountSC: Number(amountSC),
        method,
        estimatedProcessing: 'Under 24 Hours',
        message: 'Redemption request received and queued for KYC verification.',
      });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { data: wallet } = await supabase
      .from('wallets')
      .select('sweeps_coins_redeemable')
      .eq('user_id', user.id)
      .maybeSingle();

    const redeemable = Number(wallet?.sweeps_coins_redeemable ?? 0);
    if (redeemable < Number(amountSC)) {
      return NextResponse.json(
        {
          success: false,
          error: `Insufficient redeemable balance (${redeemable.toFixed(2)} SC available).`,
        },
        { status: 400 },
      );
    }

    const { data: inserted, error: insertErr } = await supabase
      .from('redemptions')
      .insert({
        user_id: user.id,
        amount_sc: Number(amountSC),
        method,
        destination_account: String(destinationAccount).trim(),
        status: 'pending',
      })
      .select('id, status')
      .single();

    if (insertErr) {
      return NextResponse.json({ success: false, error: insertErr.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      redemptionId: inserted.id,
      status: inserted.status,
      amountSC: Number(amountSC),
      method,
      estimatedProcessing: 'Under 24 Hours',
      message: 'Redemption request received and queued for review.',
    });
  } catch {
    return NextResponse.json({ success: false, error: 'Malformed request payload.' }, { status: 400 });
  }
}
