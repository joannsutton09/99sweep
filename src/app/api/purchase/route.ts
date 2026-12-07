import { NextResponse, type NextRequest } from 'next/server';
import { COIN_PACKAGES } from '@/lib/wallet-ledger';
import { initiateUapiPayment, isUapiConfigured } from '@/lib/uapi';
import { requirePlayerAuth, unauthorizedResponse } from '@/lib/auth-guard';

export async function POST(request: NextRequest) {
  const playerAuth = await requirePlayerAuth();
  if (!playerAuth) return unauthorizedResponse();

  try {
    const body = await request.json();
    const { packageId, email, returnUrl, paymentMethod, playerId } = body;

    const pkg = COIN_PACKAGES.find((p) => p.id === packageId);
    if (!pkg) {
      return NextResponse.json({ success: false, error: 'Package not found' }, { status: 404 });
    }

    if (isUapiConfigured() && email && returnUrl) {
      const checkout = await initiateUapiPayment({
        amount: pkg.priceUsd,
        email: String(email),
        return_url: String(returnUrl),
        payment_method: paymentMethod ? String(paymentMethod) : undefined,
        player_id: playerId ? String(playerId) : undefined,
      });

      return NextResponse.json({
        success: true,
        orderId: checkout.merchant_reference,
        package: pkg,
        goldCoinsCredited: pkg.goldCoins,
        freeSweepsCoinsCredited: pkg.freeSweepsCoins,
        status: 'pending_checkout',
        checkout,
      });
    }

    const orderId = 'ord_' + Math.random().toString(36).substring(2, 9);

    return NextResponse.json({
      success: true,
      orderId,
      package: pkg,
      goldCoinsCredited: pkg.goldCoins,
      freeSweepsCoinsCredited: pkg.freeSweepsCoins,
      status: 'completed',
    });
  } catch {
    return NextResponse.json({ success: false, error: 'Malformed request.' }, { status: 400 });
  }
}
