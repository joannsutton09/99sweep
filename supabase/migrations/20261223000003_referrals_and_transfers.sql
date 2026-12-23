-- 99sweepstakes.com - Referrals (7-char code, anti-fraud, deposit-triggered rewards) & Wallet/Game Transfers

-- 1. Add referral_code (7-char alphanumeric) & signup_ip to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS referral_code TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS signup_ip TEXT;

-- Backfill existing profiles without a referral_code
UPDATE public.profiles
SET referral_code = UPPER(SUBSTRING(REPLACE(id::TEXT, '-', '') FROM 1 FOR 7))
WHERE referral_code IS NULL;

-- 2. Extend ledger_entries reason check to include deposits, transfers, and referral bonuses
ALTER TABLE public.ledger_entries DROP CONSTRAINT IF EXISTS ledger_entries_reason_check;
ALTER TABLE public.ledger_entries ADD CONSTRAINT ledger_entries_reason_check CHECK (reason IN (
  'welcome_bonus',
  'daily_spin',
  'coin_purchase',
  'free_sc_bonus',
  'payment_deposit',
  'wallet_to_game',
  'game_to_wallet',
  'referral_bonus',
  'game_play_bet',
  'game_win',
  'redemption_request',
  'redemption_refund',
  'admin_adjustment'
));

-- 3. Referrals tracking table (strictly scoped to referrer_id = auth.uid())
CREATE TABLE IF NOT EXISTS public.referrals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  referrer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  referred_user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  referred_email TEXT NOT NULL,
  referral_code TEXT NOT NULL,
  deposit_made BOOLEAN NOT NULL DEFAULT false,
  qualifying_deposit_usd NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  reward_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  status TEXT NOT NULL DEFAULT 'pending_deposit' CHECK (status IN ('pending_deposit', 'rewarded', 'blocked_fraud')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  rewarded_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_referrals_referrer_id ON public.referrals(referrer_id);

ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Referrers can read own referral history" ON public.referrals
  FOR SELECT USING (auth.uid() = referrer_id);

-- 4. Helper to generate a 7-character alphanumeric referral code
CREATE OR REPLACE FUNCTION public.generate_referral_code_7()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result TEXT := '';
  i INT;
BEGIN
  FOR i IN 1..7 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::INT, 1);
  END LOOP;
  RETURN result;
END;
$$;

-- 5. Update handle_new_user() to assign 7-char referral_code and referred_by_code
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name TEXT;
  v_dob DATE;
  v_wallet_id UUID;
  v_ref_code TEXT;
  v_referred_by TEXT;
BEGIN
  v_full_name := COALESCE(
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'name',
    split_part(COALESCE(NEW.email, 'player@99sweepstakes.com'), '@', 1)
  );

  v_referred_by := NULLIF(UPPER(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'referred_by_code', ''))), '');

  BEGIN
    v_dob := (NEW.raw_user_meta_data ->> 'date_of_birth')::DATE;
  EXCEPTION WHEN OTHERS THEN
    v_dob := DATE '2000-01-01';
  END;

  IF v_dob IS NULL THEN
    v_dob := DATE '2000-01-01';
  END IF;

  v_ref_code := public.generate_referral_code_7();

  INSERT INTO public.profiles (id, full_name, date_of_birth, referred_by_code, referral_code, age_verified_at)
  VALUES (
    NEW.id,
    v_full_name,
    v_dob,
    v_referred_by,
    v_ref_code,
    CASE WHEN NEW.raw_user_meta_data ->> 'date_of_birth' IS NOT NULL THEN NOW() ELSE NULL END
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.wallets (user_id, gold_coins, sweeps_coins, sweeps_coins_unplayed, sweeps_coins_redeemable)
  VALUES (NEW.id, 500.00, 5.00, 5.00, 0.00)
  ON CONFLICT (user_id) DO NOTHING
  RETURNING id INTO v_wallet_id;

  IF v_wallet_id IS NOT NULL THEN
    INSERT INTO public.ledger_entries (wallet_id, currency, amount, balance_after, reason, idempotency_key)
    VALUES
      (v_wallet_id, 'GC', 500.00, 500.00, 'welcome_bonus', 'welcome_gc_' || NEW.id::TEXT),
      (v_wallet_id, 'SC', 5.00, 5.00, 'welcome_bonus', 'welcome_sc_' || NEW.id::TEXT)
    ON CONFLICT (idempotency_key) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;
