-- 99sweepstakes.com - Dynamic Deposit Plans (Credits + Bonus Credits)

ALTER TABLE public.coin_packages
  ADD COLUMN IF NOT EXISTS deposit_credits NUMERIC(10, 2) NOT NULL DEFAULT 5.00,
  ADD COLUMN IF NOT EXISTS bonus_credits NUMERIC(10, 2) NOT NULL DEFAULT 2.00;

UPDATE public.coin_packages SET deposit_credits = 5.00, bonus_credits = 2.00 WHERE id = 'pkg_starter';
UPDATE public.coin_packages SET deposit_credits = 10.00, bonus_credits = 3.00 WHERE id = 'pkg_bronze';
UPDATE public.coin_packages SET deposit_credits = 20.00, bonus_credits = 5.00 WHERE id = 'pkg_popular';
UPDATE public.coin_packages SET deposit_credits = 50.00, bonus_credits = 15.00 WHERE id = 'pkg_pro';
UPDATE public.coin_packages SET deposit_credits = 100.00, bonus_credits = 35.00 WHERE id = 'pkg_whale';
