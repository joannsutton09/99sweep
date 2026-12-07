import { createHmac, randomUUID } from 'node:crypto';
import { env } from '@/config/env';

export interface UapiGame {
  id: number;
  code: string;
  name: string;
  category?: string;
  status: 'active' | 'inactive' | string;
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
  capabilities?: {
    supports_password_reset?: boolean;
    supports_kick?: boolean;
  };
}

export interface UapiPaymentMethod {
  code: string;
  label: string;
  preset_amounts?: number[];
  allow_custom_amount?: boolean;
  min_amount?: number;
  max_amount?: number;
}

export interface UapiError extends Error {
  status: number;
  code?: string;
  details?: unknown;
}

/** Maps UApi game codes to existing 99sweepstakes.com route slugs. */
export const UAPI_CODE_TO_SLUG: Record<string, string> = {
  GV_PROVIDER_GAME: 'game-vault',
  GAMEROOM777: 'game-room',
  FIREKIRIN: 'fire-kirin',
  MILKYWAY: 'milky-way',
  ORIONSTARS: 'orion-stars',
  CASHMACHINE777: 'cash-machine',
  ROYAL_VAULT: 'royal-vault',
  DRAGON_FURY: 'dragon-fury',
  ESTAR: 'estar',
  ULTRA_THUNDER: 'ultra-thunder',
  ROYAL_TREASURE: 'royal-treasure',
};

export const SLUG_TO_UAPI_CODE: Record<string, string> = Object.fromEntries(
  Object.entries(UAPI_CODE_TO_SLUG).map(([code, slug]) => [slug, code]),
);

export function isUapiConfigured(): boolean {
  return Boolean(env.UAPI_BASE_URL && env.UAPI_API_KEY);
}

function createUapiError(message: string, status: number, code?: string, details?: unknown): UapiError {
  const err = new Error(message) as UapiError;
  err.status = status;
  err.code = code;
  err.details = details;
  return err;
}

export function buildUapiSignature(
  timestamp: number,
  method: string,
  pathWithQuery: string,
  rawJsonBody: string,
  secret: string,
): string {
  const payload = `${timestamp}.${method.toUpperCase()}.${pathWithQuery}.${rawJsonBody}`;
  return createHmac('sha256', secret).update(payload).digest('hex');
}

export async function uapiRequest<T = Record<string, unknown>>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  pathWithQuery: string,
  options?: {
    body?: unknown;
    idempotencyKey?: string;
    cache?: RequestCache;
    next?: { revalidate?: number | false; tags?: string[] };
  },
): Promise<T> {
  if (!env.UAPI_BASE_URL || !env.UAPI_API_KEY) {
    throw createUapiError('UApi credentials are not configured in environment variables.', 503, 'UAPI_NOT_CONFIGURED');
  }

  const baseUrl = env.UAPI_BASE_URL.replace(/\/+$/, '');
  const normalizedPath = pathWithQuery.startsWith('/') ? pathWithQuery : `/${pathWithQuery}`;
  const rawBody = options?.body !== undefined ? JSON.stringify(options.body) : '';
  const origin = env.UAPI_ORIGIN || env.NEXT_PUBLIC_SITE_URL;

  const headers: Record<string, string> = {
    'X-API-Key': env.UAPI_API_KEY,
    Origin: origin,
    Referer: origin,
    Accept: 'application/json',
    'Accept-Encoding': 'br, gzip, deflate',
  };

  if (method === 'POST' || method === 'PUT') {
    headers['Content-Type'] = 'application/json';
  }

  if (options?.idempotencyKey) {
    headers['X-Idempotency-Key'] = options.idempotencyKey;
  }

  if (env.UAPI_REQUIRE_SIGNATURE === 'true' || env.UAPI_API_SECRET) {
    if (!env.UAPI_API_SECRET) {
      throw createUapiError('UAPI_API_SECRET is required when signing is enabled.', 500, 'UAPI_MISSING_SECRET');
    }
    const timestamp = Math.floor(Date.now() / 1000);
    headers['X-Timestamp'] = String(timestamp);
    headers['X-Signature'] = buildUapiSignature(
      timestamp,
      method,
      normalizedPath,
      rawBody,
      env.UAPI_API_SECRET,
    );
  }

  const fetchInit: RequestInit & { next?: { revalidate?: number | false; tags?: string[] } } = {
    method,
    headers,
    body: rawBody || undefined,
  };
  if (options?.next) {
    fetchInit.next = options.next;
  } else {
    fetchInit.cache = options?.cache ?? 'no-store';
  }

  const res = await fetch(`${baseUrl}${normalizedPath}`, fetchInit);

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const errCode = typeof data.error === 'string' ? data.error : typeof data.code === 'string' ? data.code : 'UAPI_ERROR';
    const errMsg = typeof data.message === 'string' ? data.message : `UApi request failed (${res.status})`;
    throw createUapiError(errMsg, res.status, errCode, data);
  }

  return data as T;
}

// ---------------------------------------------------------------------------
// 1. Games & Game Page Details
// ---------------------------------------------------------------------------

export async function listUapiGames() {
  return uapiRequest<{ success: boolean; data: UapiGame[]; total?: number; timestamp?: number }>(
    'GET',
    '/api/v1/games',
    { next: { revalidate: 60, tags: ['uapi-games'] } },
  );
}

export async function getUapiGameCatalog(gameCode: string) {
  return uapiRequest<{ success: boolean; game_code: string; data: Array<Record<string, unknown>>; message?: string }>(
    'GET',
    `/api/v1/games/${encodeURIComponent(gameCode)}/catalog`,
    { next: { revalidate: 60, tags: ['uapi-games'] } },
  );
}

export async function getUapiGameUrls(gameCode: string) {
  return uapiRequest<{
    success: boolean;
    game: { name: string; code: string; status: string };
    urls: { player_game_url?: string };
  }>('GET', `/api/v1/games/${encodeURIComponent(gameCode)}/urls`, {
    next: { revalidate: 60, tags: ['uapi-games'] },
  });
}

export async function getUapiPlayerUrl(gameCode: string) {
  return uapiRequest<{
    success: boolean;
    game_code: string;
    game_name: string;
    player_game_url: string;
  }>('GET', `/api/v1/games/${encodeURIComponent(gameCode)}/player-url`, {
    next: { revalidate: 60, tags: ['uapi-games'] },
  });
}

export async function getUapiDownloadCode(gameCode: string) {
  return uapiRequest<{
    success: boolean;
    game_code: string;
    download_code: string;
    message?: string;
  }>('POST', '/api/v1/games/download-code', { body: { game_code: gameCode } });
}

export interface UapiGameAccount {
  account_id: string;
  game_code: string;
  game_username: string;
  game_password?: string;
  balance: number;
  status: string;
  player_game_url?: string;
}

export async function createUapiGameAccount(payload: {
  game_code: string;
  username?: string;
  password?: string;
  nickname?: string;
}) {
  return uapiRequest<{
    success: boolean;
    message?: string;
    data: UapiGameAccount;
  }>('POST', '/api/v1/accounts', { body: payload });
}

export async function listUapiGameAccounts(params?: {
  game_code?: string;
  search?: string;
  per_page?: number;
}) {
  const qs = new URLSearchParams();
  if (params?.game_code) qs.set('game_code', params.game_code);
  if (params?.search) qs.set('search', params.search);
  if (params?.per_page) qs.set('per_page', String(params.per_page));
  const query = qs.toString() ? `?${qs.toString()}` : '';
  return uapiRequest<{ success: boolean; data: UapiGameAccount[] }>(
    'GET',
    `/api/v1/accounts${query}`,
  );
}

export async function getUapiGameAccount(account: string) {
  return uapiRequest<{ success: boolean; data: UapiGameAccount }>(
    'GET',
    `/api/v1/accounts/${encodeURIComponent(account)}`,
  );
}

// ---------------------------------------------------------------------------
// 2. Transactions & Wallet Transfers
// ---------------------------------------------------------------------------

export async function listUapiTransactions(params?: { account?: string; page?: number; per_page?: number }) {
  const qs = new URLSearchParams();
  if (params?.account) qs.set('account', params.account);
  if (params?.page) qs.set('page', String(params.page));
  if (params?.per_page) qs.set('per_page', String(params.per_page));
  const query = qs.toString() ? `?${qs.toString()}` : '';
  return uapiRequest('GET', `/api/v1/transactions${query}`);
}

export async function getUapiAccountTransactions(
  account: string,
  params?: { page?: number; per_page?: number },
) {
  const qs = new URLSearchParams();
  if (params?.page) qs.set('page', String(params.page));
  if (params?.per_page) qs.set('per_page', String(params.per_page));
  const query = qs.toString() ? `?${qs.toString()}` : '';
  return uapiRequest('GET', `/api/v1/accounts/${encodeURIComponent(account)}/transactions${query}`);
}

export async function getUapiAccountRecords(
  account: string,
  recordType: 'game-records' | 'trade-records' | 'jp-records',
  params?: { from_date?: string; to_date?: string },
) {
  const qs = new URLSearchParams();
  if (params?.from_date) qs.set('from_date', params.from_date);
  if (params?.to_date) qs.set('to_date', params.to_date);
  const query = qs.toString() ? `?${qs.toString()}` : '';
  return uapiRequest('GET', `/api/v1/accounts/${encodeURIComponent(account)}/${recordType}${query}`);
}

export async function getUapiWalletBalance() {
  return uapiRequest<{
    success: boolean;
    data: {
      client_id: number;
      domain: string;
      credit_mode: string;
      remaining_balance: number;
      used_balance: number;
      credit_limits?: Record<string, unknown>;
    };
  }>('GET', '/api/v1/wallet/balance');
}

export async function getUapiAccountBalance(account: string, gameCode?: string) {
  const query = gameCode ? `?game_code=${encodeURIComponent(gameCode)}` : '';
  return uapiRequest('GET', `/api/v1/accounts/${encodeURIComponent(account)}/balance${query}`);
}

export async function uapiTransferIn(
  payload: {
    game_code: string;
    account: string;
    credits: number;
    type?: 'transfer_in' | 'deposit' | 'bonus' | 'freeplay' | 'manual_deposit';
    notes?: string;
  },
  idempotencyKey: string = randomUUID(),
) {
  return uapiRequest('POST', '/api/v1/wallet/transfer-in', {
    body: payload,
    idempotencyKey,
  });
}

export async function uapiTransferOut(
  payload: {
    game_code: string;
    account: string;
    credits: number;
  },
  idempotencyKey: string = randomUUID(),
) {
  return uapiRequest('POST', '/api/v1/wallet/transfer-out', {
    body: payload,
    idempotencyKey,
  });
}

// ---------------------------------------------------------------------------
// 3. Payments (TapTapUp)
// ---------------------------------------------------------------------------

export async function listUapiPaymentMethods() {
  return uapiRequest<{
    success: boolean;
    provider: string;
    enabled: boolean;
    methods: UapiPaymentMethod[];
  }>('GET', '/api/v1/payments/methods', {
    next: { revalidate: 60, tags: ['uapi-payments'] },
  });
}

export async function initiateUapiPayment(payload: {
  amount: number;
  email: string;
  return_url: string;
  payment_method?: string;
  player_id?: string;
  merchant_reference?: string;
  webhook_url?: string;
}) {
  return uapiRequest<{
    success: boolean;
    provider: string;
    payment_method?: string;
    merchant_reference: string;
    redirect_url: string;
    token: string;
    expires_in: number;
    requested_amount: number;
    message?: string;
  }>('POST', '/api/v1/payments/initiate', { body: payload });
}

export async function verifyUapiPaymentToken(token: string) {
  return uapiRequest('POST', '/api/v1/payments/verify-token', { body: { token } });
}

export async function getUapiPaymentStatus(token: string) {
  return uapiRequest('GET', `/api/v1/payments/status/${encodeURIComponent(token)}`);
}
