import { NextResponse } from 'next/server';

export async function GET() {
  // In a real environment, read from authenticated user's session
  // For demo & client hydration, return standard active initial balances
  return NextResponse.json({
    goldCoins: 500,
    sweepsCoins: 5,
    sweepsCoinsUnplayed: 5,
    sweepsCoinsRedeemable: 0,
    minRedemptionSc: 20.0,
    playthroughRequired: '1x',
  });
}
