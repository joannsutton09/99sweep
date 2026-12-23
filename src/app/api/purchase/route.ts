import { NextResponse, type NextRequest } from 'next/server';
import { COIN_PACKAGES } from '@/lib/wallet-ledger';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ source: 'static', packages: COIN_PACKAGES });
  }

  const { data, error } = await supabase
    .from('coin_packages')
    .select('id, name, price_usd, gold_coins, free_sweeps_coins, badge, is_popular, sort_order')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  if (error || !data || data.length === 0) {
    return NextResponse.json({ source: 'static', packages: COIN_PACKAGES });
  }

  return NextResponse.json({
    source: 'supabase',
    packages: data.map((p) => ({
      id: p.id,
      name: p.name,
      priceUsd: Number(p.price_usd),
      goldCoins: Number(p.gold_coins),
      freeSweepsCoins: Number(p.free_sweeps_coins),
      badge: p.badge ?? undefined,
      isPopular: p.is_popular,
    })),
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { packageId } = body;

    const pkg = COIN_PACKAGES.find((p) => p.id === packageId);
    if (!pkg) {
      return NextResponse.json({ success: false, error: 'Package not found' }, { status: 404 });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      const orderId = 'ord_' + Math.random().toString(36).substring(2, 9);
      return NextResponse.json({
        success: true,
        orderId,
        package: pkg,
        goldCoinsCredited: pkg.goldCoins,
        freeSweepsCoinsCredited: pkg.freeSweepsCoins,
        status: 'completed',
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
      .select('id')
      .eq('user_id', user.id)
      .maybeSingle();

    const { data: tx, error: txErr } = await supabase
      .from('payment_transactions')
      .insert({
        user_id: user.id,
        wallet_id: wallet?.id ?? null,
        package_id: pkg.id,
        gateway_provider: 'external_gateway',
        amount_usd: pkg.priceUsd,
        gold_coins_credited: pkg.goldCoins,
        sweeps_coins_bonus: pkg.freeSweepsCoins,
        status: 'pending',
      })
      .select('id, status')
      .single();

    if (txErr) {
      return NextResponse.json({ success: false, error: txErr.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      orderId: tx.id,
      package: pkg,
      goldCoinsCredited: pkg.goldCoins,
      freeSweepsCoinsCredited: pkg.freeSweepsCoins,
      status: tx.status,
    });
  } catch {
    return NextResponse.json({ success: false, error: 'Malformed request.' }, { status: 400 });
  }
}
