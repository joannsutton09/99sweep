-- 99sweepstakes.com - UApi Game Accounts & Affiliate Referrals Migration

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS referral_code TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS signup_ip TEXT;

-- 1. game_accounts table (1 account per user per game)
CREATE TABLE IF NOT EXISTS public.game_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    game_code TEXT NOT NULL,
    game_slug TEXT NOT NULL,
    account_id TEXT,
    game_username TEXT NOT NULL,
    game_password TEXT NOT NULL,
    player_game_url TEXT,
    balance NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, game_code)
);

-- 2. affiliate_referrals table (tracks registrations, rewards, wins, and claimed/pending status)
CREATE TABLE IF NOT EXISTS public.affiliate_referrals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    referrer_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    referrer_code TEXT NOT NULL,
    referred_user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    referred_name TEXT,
    signup_ip TEXT,
    reward_sc NUMERIC(10, 2) NOT NULL DEFAULT 5.00,
    total_win_sc NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'claimed', 'hold')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.game_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_referrals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own game accounts" ON public.game_accounts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can read own affiliate referrals" ON public.affiliate_referrals
    FOR SELECT USING (auth.uid() = referrer_user_id);
