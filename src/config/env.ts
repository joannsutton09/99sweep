import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  NEXT_PUBLIC_SITE_URL: z.string().url().default('https://99sweepstakes.com'),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
  UAPI_BASE_URL: z.string().url().optional(),
  UAPI_API_KEY: z.string().min(1).optional(),
  UAPI_API_SECRET: z.string().min(1).optional(),
  UAPI_ORIGIN: z.string().url().optional(),
  UAPI_REQUIRE_SIGNATURE: z.enum(['true', 'false']).default('false'),
});

function validateEnv() {
  const parsed = envSchema.safeParse({
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || 'https://99sweepstakes.com',
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || undefined,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || undefined,
    UAPI_BASE_URL: process.env.UAPI_BASE_URL || undefined,
    UAPI_API_KEY: process.env.UAPI_API_KEY || undefined,
    UAPI_API_SECRET: process.env.UAPI_API_SECRET || undefined,
    UAPI_ORIGIN: process.env.UAPI_ORIGIN || undefined,
    UAPI_REQUIRE_SIGNATURE: process.env.UAPI_REQUIRE_SIGNATURE === 'true' ? 'true' : 'false',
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
    }
  );
}

export const env = validateEnv();
