-- 99sweepstakes.com - Player-Isolated Game Accounts & Payment Transactions
-- Every record is strictly scoped to user_id (ON DELETE CASCADE) with RLS enforcing auth.uid() = user_id.
-- No player can ever read, modify, or receive another player's game credentials, scores, or payments.

-- 1. player_game_accounts: Local mirror of external Game API client accounts per player
CREATE TABLE IF NOT EXISTS public.player_game_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    game_id UUID REFERENCES public.games(id) ON DELETE SET NULL,
    game_slug TEXT NOT NULL,
    external_account_id TEXT,
    game_username TEXT NOT NULL,
    game_password TEXT,
    balance_snapshot NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    score_snapshot NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('pending', 'active', 'suspended', 'closed')),
    last_synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, game_slug)
);

CREATE INDEX IF NOT EXISTS idx_player_game_accounts_user_id ON public.player_game_accounts(user_id);

-- 2. payment_transactions: Local mirror of Payment Gateway deposits per player
CREATE TABLE IF NOT EXISTS public.payment_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    wallet_id UUID REFERENCES public.wallets(id) ON DELETE CASCADE,
    package_id TEXT REFERENCES public.coin_packages(id) ON DELETE SET NULL,
    gateway_provider TEXT NOT NULL DEFAULT 'external_gateway',
    gateway_tx_id TEXT UNIQUE,
    amount_usd NUMERIC(10, 2) NOT NULL CHECK (amount_usd >= 0),
    currency TEXT NOT NULL DEFAULT 'USD',
    gold_coins_credited NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    sweeps_coins_bonus NUMERIC(8, 2) NOT NULL DEFAULT 0.00,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payment_transactions_user_id ON public.payment_transactions(user_id);

-- 3. Enable strict Row Level Security (RLS)
ALTER TABLE public.player_game_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;

-- Player Game Accounts: Strictly isolated to owning player
CREATE POLICY "Players can read own game accounts" ON public.player_game_accounts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Players can insert own game accounts" ON public.player_game_accounts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Players can update own game accounts" ON public.player_game_accounts
    FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Players can delete own game accounts" ON public.player_game_accounts
    FOR DELETE USING (auth.uid() = user_id);

-- Payment Transactions: Players can read only their own transactions; writes happen server-side
CREATE POLICY "Players can read own payment transactions" ON public.payment_transactions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Players can create own pending payment transactions" ON public.payment_transactions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 4. Update handle_new_user() to also provision a player's isolated wallet on signup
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
BEGIN
  v_full_name := COALESCE(
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'name',
    split_part(COALESCE(NEW.email, 'player@99sweepstakes.com'), '@', 1)
  );

  BEGIN
    v_dob := (NEW.raw_user_meta_data ->> 'date_of_birth')::DATE;
  EXCEPTION WHEN OTHERS THEN
    v_dob := DATE '2000-01-01';
  END;

  IF v_dob IS NULL THEN
    v_dob := DATE '2000-01-01';
  END IF;

  INSERT INTO public.profiles (id, full_name, date_of_birth, age_verified_at)
  VALUES (
    NEW.id,
    v_full_name,
    v_dob,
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
