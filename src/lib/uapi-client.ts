import crypto from 'node:crypto';
import { resolveDynamicGatewayCredentials } from '@/lib/gateway-config-server';

/**
 * Unified Game API (UApi) Gateway v1.0.0 Client (Server-Only).
 * Implements HMAC-SHA256 request signing, all 16 game code mappings,
 * and all 29 canonical UApi endpoints.
 */

export interface UApiConfig {
  baseUrl: string;
  apiKey: string;
  apiSecret: string;
  origin: string;
  requireSignature: boolean;
}

export function getUApiConfig(): UApiConfig | null {
  const baseUrl = (process.env.UAPI_BASE_URL || process.env.EXTERNAL_GAME_API_URL || '').trim();
  const apiKey = (process.env.UAPI_API_KEY || process.env.EXTERNAL_GAME_API_KEY || '').trim();
  if (!baseUrl || !apiKey) return null;

  const apiSecret = (process.env.UAPI_API_SECRET || '').trim();
  const origin = (
    process.env.UAPI_ORIGIN ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    'http://localhost:3000'
  ).trim();
  const requireSignature = process.env.UAPI_REQUIRE_SIGNATURE === 'true' || Boolean(apiSecret);

  return {
    baseUrl: baseUrl.replace(/\/+$/, ''),
    apiKey,
    apiSecret,
    origin,
    requireSignature,
  };
}

export function isUApiConfigured(): boolean {
  return getUApiConfig() !== null;
}

/**
 * Maps local 99Sweepstakes game slugs to UApi canonical game_code values.
 */
const SLUG_TO_GAME_CODE: Record<string, string> = {
  'game-vault': 'GV_PROVIDER_GAME',
  gamevault: 'GV_PROVIDER_GAME',
  'game-room': 'GAMEROOM777',
  gameroom777: 'GAMEROOM777',
  fastapi: 'FASTAPI_GAME',
  'fire-kirin': 'FIREKIRIN',
  firekirin: 'FIREKIRIN',
  'milky-way': 'MILKYWAY',
  milkyway: 'MILKYWAY',
  'orion-stars': 'ORIONSTARS',
  orionstars: 'ORIONSTARS',
  'cash-machine': 'CASHMACHINE777',
  cashmachine777: 'CASHMACHINE777',
  'cash-frenzy': 'CASHFRENZY777',
  cashfrenzy777: 'CASHFRENZY777',
  g7s: 'G7S',
  'river-pay': 'RIVERPAY',
  riverpay: 'RIVERPAY',
  cashier: 'CASHIER_PROBO',
  'cashier-probo': 'CASHIER_PROBO',
  'royal-vault': 'ROYAL_VAULT',
  'dragon-fury': 'DRAGON_FURY',
  estar: 'ESTAR',
  'ultra-thunder': 'ULTRA_THUNDER',
  'royal-treasure': 'ROYAL_TREASURE',
};

export function resolveUApiGameCode(slugOrCode: string): string {
  const clean = slugOrCode.trim();
  const mapped = SLUG_TO_GAME_CODE[clean.toLowerCase()];
  if (mapped) return mapped;
  return clean.replace(/-/g, '').toUpperCase();
}

export function signUApiPayload(
  timestamp: number,
  method: string,
  pathWithOptionalQuery: string,
  rawJsonBody: string,
  apiSecret: string,
): string {
  const payload = `${timestamp}.${method.toUpperCase()}.${pathWithOptionalQuery}.${rawJsonBody}`;
  return crypto.createHmac('sha256', apiSecret).update(payload).digest('hex');
}

export interface UApiResponse<T = unknown> {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
  errorCode?: string;
}

export async function isUApiConfiguredAsync(originOverride?: string): Promise<boolean> {
  return (await resolveUApiConfig(originOverride)) !== null;
}

export async function resolveUApiConfig(originOverride?: string): Promise<UApiConfig | null> {
  const dynamicCfg = await resolveDynamicGatewayCredentials(originOverride);
  if (dynamicCfg) return dynamicCfg;
  const envCfg = getUApiConfig();
  if (!envCfg) return null;
  if (originOverride) {
    return { ...envCfg, origin: originOverride };
  }
  return envCfg;
}

async function uapiRequest<T = Record<string, unknown>>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  pathWithQuery: string,
  body?: unknown,
  idempotencyKey?: string,
  originOverride?: string,
): Promise<UApiResponse<T>> {
  const cfg = await resolveUApiConfig(originOverride);
  if (!cfg) {
    return { ok: false, status: 503, data: null, error: 'Service gateway is not configured.' };
  }

  const normalizedPath = pathWithQuery.startsWith('/') ? pathWithQuery : `/${pathWithQuery}`;
  const rawBody = body !== undefined ? JSON.stringify(body) : '';
  const timestamp = Math.floor(Date.now() / 1000);

  const headers: Record<string, string> = {
    'X-API-Key': cfg.apiKey,
    Origin: cfg.origin,
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (idempotencyKey) {
    headers['Idempotency-Key'] = idempotencyKey;
  }
  if (cfg.requireSignature && cfg.apiSecret) {
    headers['X-Timestamp'] = String(timestamp);
    headers['X-Signature'] = signUApiPayload(
      timestamp,
      method,
      normalizedPath,
      rawBody,
      cfg.apiSecret,
    );
  }

  try {
    const res = await fetch(`${cfg.baseUrl}${normalizedPath}`, {
      method,
      headers,
      body: body !== undefined ? rawBody : undefined,
      signal: AbortSignal.timeout(15000),
      cache: 'no-store',
    });

    const json = (await res.json().catch(() => null)) as
      | (T & { success?: boolean; message?: string; error?: string; code?: string })
      | null;

    if (!res.ok || (json && json.success === false)) {
      return {
        ok: false,
        status: res.status,
        data: json,
        error: json?.message || json?.error || `Gateway request failed (${res.status}).`,
        errorCode: json?.code ? String(json.code) : undefined,
      };
    }

    return { ok: true, status: res.status, data: json };
  } catch (err) {
    return {
      ok: false,
      status: 502,
      data: null,
      error: err instanceof Error ? err.message : 'Unable to reach game & payment service.',
    };
  }
}

// ============================================================================
// #01–#03 Discovery, Health & Client Balance
// ============================================================================

export function getGatewayDiscovery(originOverride?: string) {
  return uapiRequest('GET', '/api/v1/', undefined, undefined, originOverride);
}

export function pingGateway(originOverride?: string) {
  return uapiRequest('GET', '/api/v1/ping', undefined, undefined, originOverride);
}

export function getClientBalance(originOverride?: string) {
  return uapiRequest('GET', '/api/v1/client/balance', undefined, undefined, originOverride);
}

// ============================================================================
// #04–#09 Game Catalog & Platform URLs
// ============================================================================

export function listUApiGames(originOverride?: string) {
  return uapiRequest<{
    success: boolean;
    data: Array<{
      id: number;
      code: string;
      name: string;
      category?: string;
      status: string;
      logo_url?: string;
      player_game_url?: string;
      credits?: {
        funding_source?: string;
        credits_in_play?: number;
        min_transfer?: number;
        max_transfer?: number;
        whole_credits_only?: boolean;
      };
      accounts_on_domain?: number;
      capabilities?: { supports_password_reset?: boolean; supports_kick?: boolean };
    }>;
  }>('GET', '/api/v1/games', undefined, undefined, originOverride);
}

export function getGameDownloadCode(gameCodeOrSlug: string) {
  return uapiRequest<{ success: boolean; game_code: string; download_code: string }>(
    'POST',
    '/api/v1/games/download-code',
    { game_code: resolveUApiGameCode(gameCodeOrSlug) },
  );
}

export function getGameSubCatalog(gameCodeOrSlug: string) {
  return uapiRequest(
    'GET',
    `/api/v1/games/${encodeURIComponent(resolveUApiGameCode(gameCodeOrSlug))}/catalog`,
  );
}

export function getGameUrls(gameCodeOrSlug: string) {
  return uapiRequest<{
    success: boolean;
    urls: { player_game_url?: string; agent_panel_url?: string };
  }>('GET', `/api/v1/games/${encodeURIComponent(resolveUApiGameCode(gameCodeOrSlug))}/urls`);
}

export function getPlayerGameUrl(gameCodeOrSlug: string) {
  return uapiRequest<{ success: boolean; player_game_url: string }>(
    'GET',
    `/api/v1/games/${encodeURIComponent(resolveUApiGameCode(gameCodeOrSlug))}/player-url`,
  );
}

export function getAgentPanelUrl(gameCodeOrSlug: string) {
  return uapiRequest<{ success: boolean; agent_panel_url: string }>(
    'GET',
    `/api/v1/games/${encodeURIComponent(resolveUApiGameCode(gameCodeOrSlug))}/agent-panel`,
  );
}

// ============================================================================
// #10–#20 Player Game Accounts
// ============================================================================

export function createUApiAccount(params: {
  gameCodeOrSlug: string;
  username?: string;
  password?: string;
  nickname?: string;
  originOverride?: string;
}) {
  return uapiRequest<{
    success: boolean;
    data: {
      account_id: string;
      game_code: string;
      game_username: string;
      game_password: string;
      balance: number;
      status: string;
      player_game_url?: string;
    };
  }>(
    'POST',
    '/api/v1/accounts',
    {
      game_code: resolveUApiGameCode(params.gameCodeOrSlug),
      ...(params.username ? { username: params.username } : {}),
      ...(params.password ? { password: params.password } : {}),
      ...(params.nickname ? { nickname: params.nickname } : {}),
    },
    undefined,
    params.originOverride,
  );
}

export function listUApiAccounts(query?: Record<string, string | number | undefined>) {
  const qs = new URLSearchParams();
  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== '') qs.set(k, String(v));
    });
  }
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return uapiRequest('GET', `/api/v1/accounts${suffix}`);
}

export function getUApiAccount(account: string) {
  return uapiRequest('GET', `/api/v1/accounts/${encodeURIComponent(account)}`);
}

export function getLiveGameAccountBalance(
  account: string,
  gameCodeOrSlug?: string,
  originOverride?: string,
) {
  const qs = gameCodeOrSlug
    ? `?game_code=${encodeURIComponent(resolveUApiGameCode(gameCodeOrSlug))}`
    : '';
  return uapiRequest<{
    success: boolean;
    data: {
      account_id: string;
      game_code: string;
      game_username: string;
      balance: number;
      synced_at: string;
    };
  }>('GET', `/api/v1/accounts/${encodeURIComponent(account)}/balance${qs}`, undefined, undefined, originOverride);
}

export function resetUApiAccountPassword(
  account: string,
  newPassword?: string,
  gameCodeOrSlug?: string,
) {
  return uapiRequest<{
    success: boolean;
    data: { account_id: string; game_username: string; game_password: string };
  }>('POST', `/api/v1/accounts/${encodeURIComponent(account)}/password`, {
    ...(newPassword ? { new_password: newPassword } : {}),
    ...(gameCodeOrSlug ? { game_code: resolveUApiGameCode(gameCodeOrSlug) } : {}),
  });
}

export function kickUApiPlayer(account: string) {
  return uapiRequest('POST', `/api/v1/accounts/${encodeURIComponent(account)}/kick`, {});
}

export function setUApiAccountStatus(
  account: string,
  status: 'active' | 'frozen',
  reason?: string,
) {
  return uapiRequest('POST', `/api/v1/accounts/${encodeURIComponent(account)}/status`, {
    status,
    ...(reason ? { reason } : {}),
  });
}

export function getUApiAccountTransactions(account: string, page = 1, perPage = 25) {
  return uapiRequest(
    'GET',
    `/api/v1/accounts/${encodeURIComponent(account)}/transactions?page=${page}&per_page=${perPage}`,
  );
}

export function getUApiGameRecords(account: string) {
  return uapiRequest('GET', `/api/v1/accounts/${encodeURIComponent(account)}/game-records`);
}

export function getUApiTradeRecords(account: string, fromDate?: string, toDate?: string) {
  const qs = new URLSearchParams();
  if (fromDate) qs.set('from_date', fromDate);
  if (toDate) qs.set('to_date', toDate);
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return uapiRequest(
    'GET',
    `/api/v1/accounts/${encodeURIComponent(account)}/trade-records${suffix}`,
  );
}

export function getUApiJackpotRecords(account: string, fromDate?: string, toDate?: string) {
  const qs = new URLSearchParams();
  if (fromDate) qs.set('from_date', fromDate);
  if (toDate) qs.set('to_date', toDate);
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return uapiRequest(
    'GET',
    `/api/v1/accounts/${encodeURIComponent(account)}/jp-records${suffix}`,
  );
}

// ============================================================================
// #21–#24 Domain Ledger & Wallet Transfers
// ============================================================================

export function listUApiTransactions(account?: string, page = 1, perPage = 25) {
  const qs = new URLSearchParams({ page: String(page), per_page: String(perPage) });
  if (account) qs.set('account', account);
  return uapiRequest('GET', `/api/v1/transactions?${qs.toString()}`);
}

export function transferInUApiWallet(params: {
  gameCodeOrSlug: string;
  account: string;
  credits: number;
  type?: 'transfer_in' | 'deposit' | 'bonus' | 'freeplay' | 'manual_deposit';
  notes?: string;
  idempotencyKey?: string;
  originOverride?: string;
}) {
  const idem = params.idempotencyKey || crypto.randomUUID();
  return uapiRequest<{
    success: boolean;
    data: {
      transaction_id: string;
      account_id: string;
      game_username: string;
      type: string;
      credits: number;
      account_balance: number;
      remaining_balance: number;
    };
  }>(
    'POST',
    '/api/v1/wallet/transfer-in',
    {
      game_code: resolveUApiGameCode(params.gameCodeOrSlug),
      account: params.account,
      credits: params.credits,
      type: params.type ?? 'transfer_in',
      ...(params.notes ? { notes: params.notes } : {}),
    },
    idem,
    params.originOverride,
  );
}

export function transferOutUApiWallet(params: {
  gameCodeOrSlug: string;
  account: string;
  credits: number;
  idempotencyKey?: string;
  originOverride?: string;
}) {
  const idem = params.idempotencyKey || crypto.randomUUID();
  return uapiRequest<{
    success: boolean;
    data: {
      transaction_id: string;
      account_id: string;
      game_username: string;
      credits_returned: number;
      account_balance: number;
      new_balance: number;
    };
  }>(
    'POST',
    '/api/v1/wallet/transfer-out',
    {
      game_code: resolveUApiGameCode(params.gameCodeOrSlug),
      account: params.account,
      credits: params.credits,
    },
    idem,
    params.originOverride,
  );
}

export function getUApiWalletBalance() {
  return uapiRequest('GET', '/api/v1/wallet/balance');
}

// ============================================================================
// #25–#28 TapTapUp Payment Gateway
// ============================================================================

export interface UApiPaymentMethod {
  code: string;
  label: string;
  preset_amounts?: number[];
  allow_custom_amount?: boolean;
  min_amount?: number;
  max_amount?: number;
}

export function listUApiPaymentMethods(originOverride?: string) {
  return uapiRequest<{
    success: boolean;
    provider: string;
    enabled: boolean;
    methods: UApiPaymentMethod[];
  }>('GET', '/api/v1/payments/methods', undefined, undefined, originOverride);
}

export function initiateUApiPayment(params: {
  amount: number;
  email: string;
  returnUrl: string;
  paymentMethod?: string;
  playerId?: string;
  merchantReference?: string;
  webhookUrl?: string;
  originOverride?: string;
}) {
  return uapiRequest<{
    success: boolean;
    provider: string;
    payment_method: string;
    merchant_reference: string;
    redirect_url: string;
    token: string;
    expires_in: number;
    requested_amount: number;
    message?: string;
  }>(
    'POST',
    '/api/v1/payments/initiate',
    {
      amount: params.amount,
      email: params.email,
      return_url: params.returnUrl,
      ...(params.paymentMethod ? { payment_method: params.paymentMethod } : {}),
      ...(params.playerId ? { player_id: params.playerId } : {}),
      ...(params.merchantReference ? { merchant_reference: params.merchantReference } : {}),
      ...(params.webhookUrl ? { webhook_url: params.webhookUrl } : {}),
    },
    undefined,
    params.originOverride,
  );
}

export function verifyUApiPaymentToken(token: string, originOverride?: string) {
  return uapiRequest<{
    success: boolean;
    status: string;
    order_id?: string;
    amount?: number;
    merchant_reference?: string;
    payment_method?: string;
    player_id?: string;
  }>('POST', '/api/v1/payments/verify-token', { token }, undefined, originOverride);
}

export function getUApiPaymentStatus(token: string, originOverride?: string) {
  return uapiRequest<{
    success: boolean;
    status: string;
    order_id?: string;
    amount?: number;
    merchant_reference?: string;
    payment_method?: string;
    player_id?: string;
  }>('GET', `/api/v1/payments/status/${encodeURIComponent(token)}`, undefined, undefined, originOverride);
}
