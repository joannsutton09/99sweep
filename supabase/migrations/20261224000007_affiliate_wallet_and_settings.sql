-- 99sweepstakes.com - Affiliate Escrow Wallet, 14-Day Window & Admin Referral Settings

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS affiliate_balance NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (affiliate_balance >= 0),
  ADD COLUMN IF NOT EXISTS affiliate_withdrawn_total NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (affiliate_withdrawn_total >= 0);

CREATE TABLE IF NOT EXISTS public.affiliate_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  referrer_bonus NUMERIC(10, 2) NOT NULL DEFAULT 10.00,
  referred_bonus NUMERIC(10, 2) NOT NULL DEFAULT 10.00,
  min_deposit NUMERIC(10, 2) NOT NULL DEFAULT 10.00,
  max_deposit NUMERIC(10, 2) NOT NULL DEFAULT 500.00,
  valid_days INT NOT NULL DEFAULT 14,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.affiliate_settings (id, referrer_bonus, referred_bonus, min_deposit, max_deposit, valid_days)
VALUES (1, 10.00, 10.00, 10.00, 500.00, 14)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.affiliate_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read affiliate settings" ON public.affiliate_settings
  FOR SELECT USING (true);
