-- 99sweepstakes.com - Phase 9 Tier B Financial & Gameplay Schema
-- Implements Wallets, Ledger, Daily Spins, Coin Packages, Redemptions, and Responsible Gaming Limits

-- 1. wallets table (Dual virtual currency: GC for fun, SC for redemption eligibility)
CREATE TABLE IF NOT EXISTS public.wallets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    gold_coins NUMERIC(12, 2) NOT NULL DEFAULT 500.00 CHECK (gold_coins >= 0),
    sweeps_coins NUMERIC(10, 2) NOT NULL DEFAULT 5.00 CHECK (sweeps_coins >= 0),
    sweeps_coins_unplayed NUMERIC(10, 2) NOT NULL DEFAULT 5.00 CHECK (sweeps_coins_unplayed >= 0),
    sweeps_coins_redeemable NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (sweeps_coins_redeemable >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. ledger_entries table (Append-only immutable financial audit trail)
CREATE TABLE IF NOT EXISTS public.ledger_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wallet_id UUID NOT NULL REFERENCES public.wallets(id) ON DELETE CASCADE,
    currency TEXT NOT NULL CHECK (currency IN ('GC', 'SC')),
    amount NUMERIC(12, 2) NOT NULL,
    balance_after NUMERIC(12, 2) NOT NULL,
    reason TEXT NOT NULL CHECK (reason IN (
        'welcome_bonus',
        'daily_spin',
        'coin_purchase',
        'free_sc_bonus',
        'game_play_bet',
        'game_win',
        'redemption_request',
        'redemption_refund',
        'admin_adjustment'
    )),
    idempotency_key TEXT UNIQUE,
    reference_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. daily_spins table (Randomized rewards with server-side 24-hour cooldown)
CREATE TABLE IF NOT EXISTS public.daily_spins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    prize_type TEXT NOT NULL CHECK (prize_type IN ('GC', 'SC', 'MIXED')),
    gc_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
    sc_amount NUMERIC(8, 2) NOT NULL DEFAULT 0,
    streak_day INT NOT NULL DEFAULT 1,
    spun_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    cooldown_until TIMESTAMPTZ NOT NULL
);

-- 4. coin_packages table (Gold Coin packages with complimentary Sweeps Coins bonus)
CREATE TABLE IF NOT EXISTS public.coin_packages (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    price_usd NUMERIC(6, 2) NOT NULL,
    gold_coins NUMERIC(12, 2) NOT NULL,
    free_sweeps_coins NUMERIC(8, 2) NOT NULL DEFAULT 0,
    badge TEXT,
    is_popular BOOLEAN NOT NULL DEFAULT false,
    sort_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. redemptions table (Prize redemption requests with KYC and method verification)
CREATE TABLE IF NOT EXISTS public.redemptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    amount_sc NUMERIC(8, 2) NOT NULL CHECK (amount_sc >= 20.00),
    method TEXT NOT NULL CHECK (method IN ('cash_app', 'crypto_usdt', 'crypto_btc', 'bank_transfer')),
    destination_account TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'processing', 'completed', 'rejected')),
    kyc_status TEXT NOT NULL DEFAULT 'verified' CHECK (kyc_status IN ('unverified', 'pending', 'verified')),
    review_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    processed_at TIMESTAMPTZ
);

-- 6. responsible_gaming_limits table
CREATE TABLE IF NOT EXISTS public.responsible_gaming_limits (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    daily_purchase_limit_usd NUMERIC(8, 2),
    session_time_limit_minutes INT,
    self_exclusion_until TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on all Phase 9 tables
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ledger_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_spins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coin_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.responsible_gaming_limits ENABLE ROW LEVEL SECURITY;

-- Wallets RLS
CREATE POLICY "Users can read own wallet" ON public.wallets
    FOR SELECT USING (auth.uid() = user_id);

-- Ledger Entries RLS
CREATE POLICY "Users can read own ledger entries" ON public.ledger_entries
    FOR SELECT USING (EXISTS (
        SELECT 1 FROM public.wallets w WHERE w.id = ledger_entries.wallet_id AND w.user_id = auth.uid()
    ));

-- Daily Spins RLS
CREATE POLICY "Users can read own spins" ON public.daily_spins
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert spins" ON public.daily_spins
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Coin Packages RLS (Public read-only)
CREATE POLICY "Public can read active packages" ON public.coin_packages
    FOR SELECT USING (is_active = true);

-- Redemptions RLS
CREATE POLICY "Users can read own redemptions" ON public.redemptions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create redemption requests" ON public.redemptions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Responsible Gaming RLS
CREATE POLICY "Users can read own limits" ON public.responsible_gaming_limits
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own limits" ON public.responsible_gaming_limits
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own limits" ON public.responsible_gaming_limits
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Seed initial coin packages
INSERT INTO public.coin_packages (id, name, price_usd, gold_coins, free_sweeps_coins, badge, is_popular, sort_order) VALUES
('pkg_starter', 'Starter Bundle', 4.99, 5000.00, 5.00, NULL, false, 1),
('pkg_bronze', 'Bronze Pack', 9.99, 12000.00, 10.00, NULL, false, 2),
('pkg_popular', 'Gold Master Bundle', 19.99, 30000.00, 22.00, 'POPULAR', true, 3),
('pkg_pro', 'Diamond High Roller', 49.99, 85000.00, 55.00, 'BEST VALUE', false, 4),
('pkg_whale', 'Neon Jackpot Reserve', 99.99, 200000.00, 115.00, 'HOT', false, 5)
ON CONFLICT (id) DO NOTHING;
