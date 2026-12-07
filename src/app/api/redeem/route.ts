import { NextResponse, type NextRequest } from 'next/server';
import { requirePlayerAuth, unauthorizedResponse } from '@/lib/auth-guard';

export async function POST(request: NextRequest) {
  const playerAuth = await requirePlayerAuth();
  if (!playerAuth) return unauthorizedResponse();

  try {
    const body = await request.json();
    const { amountSC, method, destinationAccount } = body;

    const MIN_REDEMPTION_SC = 20.0;

    if (!amountSC || Number(amountSC) < MIN_REDEMPTION_SC) {
      return NextResponse.json(
        {
          success: false,
          error: `Minimum redemption threshold is ${MIN_REDEMPTION_SC.toFixed(2)} Sweeps Coins.`,
        },
        { status: 400 }
      );
    }

    if (!method || !['cash_app', 'crypto_usdt', 'crypto_btc', 'bank_transfer'].includes(method)) {
      return NextResponse.json(
        { success: false, error: 'Invalid redemption method selected.' },
        { status: 400 }
      );
    }

    if (!destinationAccount || String(destinationAccount).trim().length < 3) {
      return NextResponse.json(
        { success: false, error: 'Destination account/address is required.' },
        { status: 400 }
      );
    }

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
  } catch {
    return NextResponse.json({ success: false, error: 'Malformed request payload.' }, { status: 400 });
  }
}
