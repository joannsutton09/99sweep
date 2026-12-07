import { NextResponse, type NextRequest } from 'next/server';
import { getUapiAccountBalance, getUapiWalletBalance, isUapiConfigured } from '@/lib/uapi';
import { getAuthenticatedSupabaseUser } from '@/lib/supabase';
import { loadPlayerState } from '@/lib/player-db';
import { requirePlayerAuth, unauthorizedResponse } from '@/lib/auth-guard';

export async function GET(request: NextRequest) {
  const playerAuth = await requirePlayerAuth();
  if (!playerAuth) return unauthorizedResponse();
  let baseWallet = {
    goldCoins: 500,
    sweepsCoins: 5,
    sweepsCoinsUnplayed: 5,
    sweepsCoinsRedeemable: 0,
    minRedemptionSc: 20.0,
    playthroughRequired: '1x',
  };

  const auth = await getAuthenticatedSupabaseUser();
  if (auth) {
    const state = await loadPlayerState(auth.user.id);
    if (state?.wallet) {
      baseWallet = {
        ...baseWallet,
        goldCoins: Number(state.wallet.gold_coins),
        sweepsCoins: Number(state.wallet.sweeps_coins),
        sweepsCoinsUnplayed: Number(state.wallet.sweeps_coins_unplayed),
        sweepsCoinsRedeemable: Number(state.wallet.sweeps_coins_redeemable),
      };
    }
  }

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
