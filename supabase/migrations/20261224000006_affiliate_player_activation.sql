-- 99sweepstakes.com - Player Affiliate Activation State

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_affiliate BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS affiliate_applied_at TIMESTAMPTZ;
