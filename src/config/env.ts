import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  NEXT_PUBLIC_SITE_URL: z.string().url().default('https://99sweepstakes.com'),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
});

function validateEnv() {
  const parsed = envSchema.safeParse({
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || 'https://99sweepstakes.com',
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || undefined,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || undefined,
  });

  if (!parsed.success) {
    console.error('Invalid environment variables schema:', parsed.error.format());
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Invalid environment variables detected in production.');
    }
  }

  return parsed.data ?? {
    NODE_ENV: 'development',
    NEXT_PUBLIC_SITE_URL: 'https://99sweepstakes.com',
  };
}

export const env = validateEnv();
