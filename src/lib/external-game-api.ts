/**
 * External Game & Payment Gateway API Adapter (Server-Only).
 * Bridges your external Game List / Game Accounts API and Payment Gateway
 * with local Supabase mirror tables (player_game_accounts, payment_transactions).
 */

export interface ExternalGameAccountPayload {
  userId: string;
  email: string;
  gameSlug: string;
}

export interface ExternalGameAccountResponse {
  externalAccountId: string;
  gameUsername: string;
  gamePassword?: string;
  balance?: number;
}

export function isExternalGameApiConfigured(): boolean {
  return Boolean(process.env.EXTERNAL_GAME_API_URL && process.env.EXTERNAL_GAME_API_KEY);
}

export function isPaymentGatewayConfigured(): boolean {
  return Boolean(process.env.PAYMENT_GATEWAY_API_URL && process.env.PAYMENT_GATEWAY_API_KEY);
}

export async function provisionExternalGameAccount(
  payload: ExternalGameAccountPayload,
): Promise<ExternalGameAccountResponse | null> {
  const baseUrl = process.env.EXTERNAL_GAME_API_URL;
  const apiKey = process.env.EXTERNAL_GAME_API_KEY;
  if (!baseUrl || !apiKey) return null;

  const res = await fetch(`${baseUrl.replace(/\/+$/, '')}/accounts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000),
    cache: 'no-store',
  });

  if (!res.ok) return null;
  return (await res.json()) as ExternalGameAccountResponse;
}
