import { z } from 'zod';

function normalizeUrl(val?: string): string | undefined {
  const trimmed = val?.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  NEXT_PUBLIC_SITE_URL: z.string().url().default('https://99sweepstakes.com'),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  UAPI_BASE_URL: z.string().url().optional(),
  UAPI_API_KEY: z.string().min(1).optional(),
  UAPI_API_SECRET: z.string().min(1).optional(),
  UAPI_ORIGIN: z.string().url().optional(),
  UAPI_REQUIRE_SIGNATURE: z.enum(['true', 'false']).default('false'),
  UAPI_CREDITS_PER_USD: z.coerce.number().positive().default(1),
  MAILGUN_API_KEY: z.string().min(1).optional(),
  MAILGUN_DOMAIN: z.string().min(1).optional(),
  MAILGUN_FROM: z.string().min(1).optional(),
  MAILGUN_BASE_URL: z.string().url().default('https://api.mailgun.net'),
});

function validateEnv() {
  const parsed = envSchema.safeParse({
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_SITE_URL: normalizeUrl(process.env.NEXT_PUBLIC_SITE_URL) || 'https://99sweepstakes.com',
    NEXT_PUBLIC_SUPABASE_URL: normalizeUrl(process.env.NEXT_PUBLIC_SUPABASE_URL),
    NEXT_PUBLIC_SUPABASE_ANON_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
      undefined,
    SUPABASE_SERVICE_ROLE_KEY:
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
      process.env.SUPABASE_SECRET_KEY?.trim() ||
      undefined,
    UAPI_BASE_URL: normalizeUrl(process.env.UAPI_BASE_URL),
    UAPI_API_KEY: process.env.UAPI_API_KEY?.trim() || undefined,
    UAPI_API_SECRET: process.env.UAPI_API_SECRET?.trim() || undefined,
    UAPI_ORIGIN: normalizeUrl(process.env.UAPI_ORIGIN),
    UAPI_REQUIRE_SIGNATURE: process.env.UAPI_REQUIRE_SIGNATURE === 'true' ? 'true' : 'false',
    UAPI_CREDITS_PER_USD: process.env.UAPI_CREDITS_PER_USD?.trim() || undefined,
    MAILGUN_API_KEY: process.env.MAILGUN_API_KEY?.trim() || undefined,
    MAILGUN_DOMAIN: process.env.MAILGUN_DOMAIN?.trim() || undefined,
    MAILGUN_FROM: process.env.MAILGUN_FROM?.trim() || undefined,
    MAILGUN_BASE_URL: normalizeUrl(process.env.MAILGUN_BASE_URL) || 'https://api.mailgun.net',
  });

  if (!parsed.success) {
    console.error('Invalid environment variables schema:', parsed.error.format());
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Invalid environment variables detected in production.');
    }
  }

  return (
    parsed.data ?? {
      NODE_ENV: 'development' as const,
      NEXT_PUBLIC_SITE_URL: 'https://99sweepstakes.com',
      UAPI_REQUIRE_SIGNATURE: 'false' as const,
      UAPI_CREDITS_PER_USD: 1,
      MAILGUN_BASE_URL: 'https://api.mailgun.net',
    }
  );
}

export const env = validateEnv();
