import { NextResponse, type NextRequest } from 'next/server';
import { COIN_PACKAGES } from '@/lib/wallet-ledger';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { packageId } = body;

    const pkg = COIN_PACKAGES.find((p) => p.id === packageId);
    if (!pkg) {
      return NextResponse.json({ success: false, error: 'Package not found' }, { status: 404 });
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
