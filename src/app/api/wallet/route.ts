import { NextResponse, type NextRequest } from 'next/server';
import { getUapiAccountBalance, getUapiWalletBalance, isUapiConfigured } from '@/lib/uapi';

export async function GET(request: NextRequest) {
  const baseWallet = {
    goldCoins: 500,
    sweepsCoins: 5,
    sweepsCoinsUnplayed: 5,
    sweepsCoinsRedeemable: 0,
    minRedemptionSc: 20.0,
    playthroughRequired: '1x',
  };

  if (!isUapiConfigured()) {
    return NextResponse.json(baseWallet);
  }

  try {
    const account = request.nextUrl.searchParams.get('account');
    const gameCode = request.nextUrl.searchParams.get('game_code') || undefined;
    const uapiWallet = account
      ? await getUapiAccountBalance(account, gameCode)
      : await getUapiWalletBalance();

    return NextResponse.json({
      ...baseWallet,
      uapi: uapiWallet,
    });
  } catch {
    return NextResponse.json(baseWallet);
  }
}
