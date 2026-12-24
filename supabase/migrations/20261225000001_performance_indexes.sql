-- ============================================================================
-- Performance Indexes for High-Volume Player & Admin Queries
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_payment_transactions_user_created
  ON public.payment_transactions (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_redemptions_user_created
  ON public.redemptions (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_ledger_entries_wallet_created
  ON public.ledger_entries (wallet_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_player_game_accounts_user_slug
  ON public.player_game_accounts (user_id, game_slug);

CREATE INDEX IF NOT EXISTS idx_notifications_user_audience_read
  ON public.notifications (user_id, audience, is_read, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_referrals_referrer_created
  ON public.referrals (referrer_id, created_at DESC);
