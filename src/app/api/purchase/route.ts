import { NextResponse, type NextRequest } from 'next/server';
import { COIN_PACKAGES } from '@/lib/wallet-ledger';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { initiateUApiPayment, isUApiConfiguredAsync } from '@/lib/uapi-client';

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ source: 'static', packages: COIN_PACKAGES });
  }

  const { data, error } = await supabase
    .from('coin_packages')
    .select(
      'id, name, price_usd, gold_coins, free_sweeps_coins, deposit_credits, bonus_credits, badge, is_popular, sort_order',
    )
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
      depositCredits: Number(p.deposit_credits ?? p.price_usd),
      bonusCredits: Number(p.bonus_credits ?? p.free_sweeps_coins ?? 0),
      badge: p.badge ?? undefined,
      isPopular: p.is_popular,
    })),
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { packageId, customAmount, paymentMethod = 'card' } = body;

    const supabase = await createSupabaseServerClient();
    const admin = createSupabaseAdminClient();

    const isCustom = customAmount !== undefined && customAmount !== null;
    const parsedCustom = Number(customAmount);
    if (isCustom && (!Number.isFinite(parsedCustom) || parsedCustom < 5)) {
      return NextResponse.json(
        { success: false, error: 'Minimum deposit amount is $5.00 (5 Credits).' },
        { status: 400 },
      );
    }

    if (!supabase || !admin) {
      if (isCustom) {
        return NextResponse.json({
          success: true,
          orderId: 'ord_' + Math.random().toString(36).substring(2, 9),
          package: {
            id: 'custom',
            name: 'Custom Wallet Deposit',
            priceUsd: parsedCustom,
            depositCredits: parsedCustom,
            bonusCredits: 0,
          },
          depositCredits: parsedCustom,
          bonusCredits: 0,
          status: 'completed',
        });
      }
      const pkg = COIN_PACKAGES.find((p) => p.id === packageId);
      if (!pkg) {
        return NextResponse.json({ success: false, error: 'Plan not found' }, { status: 404 });
      }
      const orderId = 'ord_' + Math.random().toString(36).substring(2, 9);
      return NextResponse.json({
        success: true,
        orderId,
        package: pkg,
        depositCredits: pkg.depositCredits ?? Math.ceil(pkg.priceUsd),
        bonusCredits: pkg.bonusCredits ?? pkg.freeSweepsCoins,
        status: 'completed',
      });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    let planName = 'Custom Wallet Deposit';
    let priceUsd = parsedCustom;
    let depositCredits = parsedCustom;
    let bonusCredits = 0;
    let resolvedPackageId: string | null = null;

    if (!isCustom) {
      const { data: dbPkg } = await admin
        .from('coin_packages')
        .select('*')
        .eq('id', packageId)
        .eq('is_active', true)
        .maybeSingle();

      const fallbackPkg = COIN_PACKAGES.find((p) => p.id === packageId);
      if (!dbPkg && !fallbackPkg) {
        return NextResponse.json({ success: false, error: 'Plan not found' }, { status: 404 });
      }

      planName = dbPkg?.name ?? fallbackPkg!.name;
      priceUsd = Number(dbPkg?.price_usd ?? fallbackPkg!.priceUsd);
      depositCredits = Number(
        dbPkg?.deposit_credits ?? fallbackPkg?.depositCredits ?? Math.ceil(priceUsd),
      );
      bonusCredits = Number(
        dbPkg?.bonus_credits ?? fallbackPkg?.bonusCredits ?? fallbackPkg?.freeSweepsCoins ?? 0,
      );
      resolvedPackageId = packageId;
    }
    const totalCredits = depositCredits + bonusCredits;

    const { data: wallet } = await admin
      .from('wallets')
      .select('id, sweeps_coins, sweeps_coins_unplayed')
      .eq('user_id', user.id)
      .maybeSingle();

    const siteOrigin = request.nextUrl.origin.replace(/\/+$/, '');
    const useGateway = await isUApiConfiguredAsync(siteOrigin);
    const merchantReference = `99S-${Date.now()}-${user.id.slice(0, 6).toUpperCase()}`;

    const { data: tx, error: txErr } = await admin
      .from('payment_transactions')
      .insert({
        user_id: user.id,
        wallet_id: wallet?.id ?? null,
        package_id: resolvedPackageId,
        gateway_provider: useGateway ? 'payment_gateway' : String(paymentMethod),
        amount_usd: priceUsd,
        gold_coins_credited: depositCredits,
        sweeps_coins_bonus: bonusCredits,
        status: useGateway ? 'pending' : 'completed',
        metadata: {
          bundleNote: planName,
          paymentMethod,
          merchantReference,
          siteOrigin,
        },
      })
      .select('id, status')
      .single();

    if (txErr) {
      return NextResponse.json({ success: false, error: txErr.message }, { status: 500 });
    }

    if (useGateway) {
      const initRes = await initiateUApiPayment({
        amount: priceUsd,
        email: user.email || '',
        returnUrl: `${siteOrigin}/checkout/callback?ref=${encodeURIComponent(merchantReference)}`,
        paymentMethod: String(paymentMethod),
        playerId: user.id,
        merchantReference,
        webhookUrl: `${siteOrigin}/api/webhooks/payment`,
        originOverride: siteOrigin,
      });

      if (!initRes.ok || !initRes.data?.redirect_url) {
        await admin
          .from('payment_transactions')
          .update({ status: 'failed', updated_at: new Date().toISOString() })
          .eq('id', tx.id);
        return NextResponse.json(
          {
            success: false,
            error: 'Unable to initiate checkout payment. Please try again.',
          },
          { status: initRes.status >= 400 ? initRes.status : 502 },
        );
      }

      await admin
        .from('payment_transactions')
        .update({
          metadata: {
            bundleNote: planName,
            paymentMethod,
            merchantReference: initRes.data.merchant_reference || merchantReference,
            token: initRes.data.token,
            siteOrigin,
          },
          updated_at: new Date().toISOString(),
        })
        .eq('id', tx.id);

      return NextResponse.json({
        success: true,
        requiresRedirect: true,
        redirectUrl: initRes.data.redirect_url,
        token: initRes.data.token,
        orderId: tx.id,
        package: { id: packageId, name: planName, priceUsd, depositCredits, bonusCredits },
        depositCredits,
        bonusCredits,
        status: 'pending',
      });
    }

    if (wallet) {
      const nextSc = Number((Number(wallet.sweeps_coins) + totalCredits).toFixed(2));
      const nextUnplayed = Number((Number(wallet.sweeps_coins_unplayed) + totalCredits).toFixed(2));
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
          reference_id: `${planName} (${tx.id})`,
        }),
      ]);
    }

    return NextResponse.json({
      success: true,
      orderId: tx.id,
      package: { id: packageId, name: planName, priceUsd, depositCredits, bonusCredits },
      depositCredits,
      bonusCredits,
      status: tx.status,
    });
  } catch {
    return NextResponse.json({ success: false, error: 'Malformed request.' }, { status: 400 });
  }
}
