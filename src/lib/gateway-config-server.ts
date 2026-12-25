import fs from 'node:fs/promises';
import path from 'node:path';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { decryptSecret, encryptSecret } from '@/lib/crypto-vault';

export interface DomainGatewayBinding {
  domain: string; // e.g. "https://domain1.com" or "domain1.com"
  baseUrl: string;
  apiKey: string;
  apiSecret: string;
  requireSignature: boolean;
}

export interface StoredGatewayConfig {
  baseUrl: string;
  apiKeyEncrypted: string;
  apiSecretEncrypted: string;
  origin: string;
  requireSignature: boolean;
  domainBindings?: Array<{
    domain: string;
    baseUrl: string;
    apiKeyEncrypted: string;
    apiSecretEncrypted: string;
    requireSignature: boolean;
  }>;
  updatedAt?: string;
}

export interface MaskedGatewayConfig {
  baseUrl: string;
  apiKeyMasked: string;
  hasApiKey: boolean;
  apiSecretMasked: string;
  hasApiSecret: boolean;
  origin: string;
  requireSignature: boolean;
  domainBindings: Array<{
    domain: string;
    baseUrl: string;
    apiKeyMasked: string;
    hasApiKey: boolean;
    hasApiSecret: boolean;
    requireSignature: boolean;
  }>;
}

const DATA_DIR = path.join(process.cwd(), '.data');
const GATEWAY_FILE = path.join(DATA_DIR, 'gateway-config.json');
const g = globalThis as typeof globalThis & { __99sGatewayConfig?: StoredGatewayConfig };

function maskSecret(plain: string): string {
  if (!plain) return '';
  if (plain.length <= 6) return '••••••';
  return `••••••••${plain.slice(-4)}`;
}

function normalizeHost(urlOrHost: string): string {
  const clean = urlOrHost.trim().toLowerCase();
  try {
    const withProto = clean.startsWith('http') ? clean : `https://${clean}`;
    return new URL(withProto).host;
  } catch {
    return clean.replace(/^https?:\/\//, '').split('/')[0];
  }
}

export async function readStoredGatewayConfig(): Promise<StoredGatewayConfig | null> {
  const admin = createSupabaseAdminClient();
  if (admin) {
    const { data } = await admin
      .from('site_settings')
      .select('settings')
      .eq('id', 1)
      .maybeSingle();
    const raw = (data?.settings as { __gatewayConfig?: StoredGatewayConfig } | undefined)
      ?.__gatewayConfig;
    if (raw?.baseUrl && raw?.apiKeyEncrypted) {
      g.__99sGatewayConfig = raw;
      return raw;
    }
  }

  if (g.__99sGatewayConfig) return g.__99sGatewayConfig;
  try {
    const text = await fs.readFile(GATEWAY_FILE, 'utf8');
    const parsed = JSON.parse(text) as StoredGatewayConfig;
    g.__99sGatewayConfig = parsed;
    return parsed;
  } catch {
    return null;
  }
}

export async function saveGatewayConfig(input: {
  baseUrl?: string;
  apiKey?: string;
  apiSecret?: string;
  origin?: string;
  requireSignature?: boolean;
  domainBindings?: Array<{
    domain: string;
    baseUrl: string;
    apiKey?: string;
    apiSecret?: string;
    requireSignature?: boolean;
  }>;
}): Promise<MaskedGatewayConfig> {
  const existing = await readStoredGatewayConfig();

  const nextApiKeyEncrypted =
    input.apiKey && input.apiKey.trim() && !input.apiKey.includes('••••')
      ? encryptSecret(input.apiKey.trim())
      : existing?.apiKeyEncrypted || '';

  const nextApiSecretEncrypted =
    input.apiSecret && input.apiSecret.trim() && !input.apiSecret.includes('••••')
      ? encryptSecret(input.apiSecret.trim())
      : existing?.apiSecretEncrypted || '';

  const nextBindings = (input.domainBindings ?? existing?.domainBindings ?? []).map((b, idx) => {
    const prev = existing?.domainBindings?.[idx];
    const bInput = b as {
      domain: string;
      baseUrl: string;
      apiKey?: string;
      apiSecret?: string;
      apiKeyEncrypted?: string;
      apiSecretEncrypted?: string;
      requireSignature?: boolean;
    };
    const keyEnc =
      bInput.apiKey && bInput.apiKey.trim() && !bInput.apiKey.includes('••••')
        ? encryptSecret(bInput.apiKey.trim())
        : bInput.apiKeyEncrypted || prev?.apiKeyEncrypted || '';
    const secEnc =
      bInput.apiSecret && bInput.apiSecret.trim() && !bInput.apiSecret.includes('••••')
        ? encryptSecret(bInput.apiSecret.trim())
        : bInput.apiSecretEncrypted || prev?.apiSecretEncrypted || '';
    return {
      domain: b.domain.trim(),
      baseUrl: b.baseUrl.trim().replace(/\/+$/, ''),
      apiKeyEncrypted: keyEnc,
      apiSecretEncrypted: secEnc,
      requireSignature: b.requireSignature ?? true,
    };
  });

  const next: StoredGatewayConfig = {
    baseUrl: (input.baseUrl ?? existing?.baseUrl ?? '').trim().replace(/\/+$/, ''),
    apiKeyEncrypted: nextApiKeyEncrypted,
    apiSecretEncrypted: nextApiSecretEncrypted,
    origin: (input.origin ?? existing?.origin ?? '').trim(),
    requireSignature: input.requireSignature ?? existing?.requireSignature ?? true,
    domainBindings: nextBindings,
    updatedAt: new Date().toISOString(),
  };

  g.__99sGatewayConfig = next;

  const admin = createSupabaseAdminClient();
  if (admin) {
    const { data: currentRow } = await admin
      .from('site_settings')
      .select('settings')
      .eq('id', 1)
      .maybeSingle();
    const currentSettings = (currentRow?.settings as Record<string, unknown> | undefined) ?? {};
    await admin.from('site_settings').upsert({
      id: 1,
      settings: { ...currentSettings, __gatewayConfig: next },
      updated_at: new Date().toISOString(),
    });
  } else {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(GATEWAY_FILE, JSON.stringify(next, null, 2), 'utf8');
    } catch {
      // Ignore read-only filesystem in serverless
    }
  }

  return getMaskedGatewayConfig();
}

export async function getMaskedGatewayConfig(): Promise<MaskedGatewayConfig> {
  const stored = await readStoredGatewayConfig();
  const envKey = (process.env.UAPI_API_KEY || process.env.EXTERNAL_GAME_API_KEY || '').trim();
  const envSec = (process.env.UAPI_API_SECRET || '').trim();

  const plainKey = decryptSecret(stored?.apiKeyEncrypted) || envKey;
  const plainSec = decryptSecret(stored?.apiSecretEncrypted) || envSec;

  return {
    baseUrl:
      stored?.baseUrl ||
      (process.env.UAPI_BASE_URL || process.env.EXTERNAL_GAME_API_URL || '').trim(),
    apiKeyMasked: maskSecret(plainKey),
    hasApiKey: Boolean(plainKey),
    apiSecretMasked: maskSecret(plainSec),
    hasApiSecret: Boolean(plainSec),
    origin:
      stored?.origin ||
      (process.env.UAPI_ORIGIN || process.env.NEXT_PUBLIC_SITE_URL || '').trim(),
    requireSignature:
      stored?.requireSignature ??
      (process.env.UAPI_REQUIRE_SIGNATURE === 'true' || Boolean(plainSec)),
    domainBindings: (stored?.domainBindings ?? []).map((b) => {
      const k = decryptSecret(b.apiKeyEncrypted) || '';
      const s = decryptSecret(b.apiSecretEncrypted) || '';
      return {
        domain: b.domain,
        baseUrl: b.baseUrl,
        apiKeyMasked: maskSecret(k),
        hasApiKey: Boolean(k),
        hasApiSecret: Boolean(s),
        requireSignature: b.requireSignature,
      };
    }),
  };
}

export async function resolveDynamicGatewayCredentials(requestOriginOrHost?: string): Promise<{
  baseUrl: string;
  apiKey: string;
  apiSecret: string;
  origin: string;
  requireSignature: boolean;
} | null> {
  const stored = await readStoredGatewayConfig();

  // 1. Match domain-specific binding if requestOriginOrHost matches one
  if (requestOriginOrHost && stored?.domainBindings?.length) {
    const targetHost = normalizeHost(requestOriginOrHost);
    const matched = stored.domainBindings.find(
      (b) => normalizeHost(b.domain) === targetHost,
    );
    if (matched) {
      const apiKey = decryptSecret(matched.apiKeyEncrypted) || '';
      const apiSecret = decryptSecret(matched.apiSecretEncrypted) || '';
      if (matched.baseUrl && apiKey) {
        return {
          baseUrl: matched.baseUrl.replace(/\/+$/, ''),
          apiKey,
          apiSecret,
          origin: requestOriginOrHost.startsWith('http')
            ? requestOriginOrHost
            : `https://${targetHost}`,
          requireSignature: matched.requireSignature || Boolean(apiSecret),
        };
      }
    }
  }

  // 2. Primary stored dynamic gateway config
  if (stored?.baseUrl && stored.apiKeyEncrypted) {
    const apiKey = decryptSecret(stored.apiKeyEncrypted) || '';
    const apiSecret = decryptSecret(stored.apiSecretEncrypted) || '';
    if (apiKey) {
      return {
        baseUrl: stored.baseUrl.replace(/\/+$/, ''),
        apiKey,
        apiSecret,
        origin:
          requestOriginOrHost ||
          stored.origin ||
          process.env.NEXT_PUBLIC_SITE_URL ||
          'http://localhost:3000',
        requireSignature: stored.requireSignature || Boolean(apiSecret),
      };
    }
  }

  return null;
}
