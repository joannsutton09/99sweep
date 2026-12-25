/**
 * External Game & Payment Gateway API Adapter (Server-Only).
 * Delegates to the Unified Game API (UApi) v1.0.0 client in src/lib/uapi-client.ts.
 */

import {
  createUApiAccount,
  isUApiConfigured,
} from '@/lib/uapi-client';

export interface ExternalGameAccountPayload {
  userId: string;
  email: string;
  gameSlug: string;
  username?: string;
  password?: string;
  nickname?: string;
  originOverride?: string;
}

export interface ExternalGameAccountResponse {
  externalAccountId: string;
  gameUsername: string;
  gamePassword?: string;
  balance?: number;
  playerGameUrl?: string;
}

export function isExternalGameApiConfigured(): boolean {
  return isUApiConfigured();
}

export function isPaymentGatewayConfigured(): boolean {
  return isUApiConfigured();
}

export async function provisionExternalGameAccount(
  payload: ExternalGameAccountPayload,
): Promise<ExternalGameAccountResponse | null> {
  const res = await createUApiAccount({
    gameCodeOrSlug: payload.gameSlug,
    username: payload.username,
    password: payload.password,
    nickname: payload.nickname,
    originOverride: payload.originOverride,
  });

  if (!res.ok || !res.data?.data) return null;

  const acc = res.data.data;
  return {
    externalAccountId: acc.account_id,
    gameUsername: acc.game_username,
    gamePassword: acc.game_password,
    balance: Number(acc.balance ?? 0),
    playerGameUrl: acc.player_game_url,
  };
}
