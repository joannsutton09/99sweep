-- 99sweepstakes.com - Staff Permissions, Atomic Daily Spin RPC & Security Hardening

-- 1. Add granular permissions array to profiles for staff/admin RBAC
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS permissions JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 2. Atomic Daily Spin RPC: enforces 24h cooldown, inserts daily_spins, credits playable credits,
--    and appends an immutable ledger_entries row in a single database transaction.
CREATE OR REPLACE FUNCTION public.execute_daily_spin(
  p_user_id UUID,
  p_prize_type TEXT,
  p_sc_amount NUMERIC,
  p_cooldown_until TIMESTAMPTZ
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_last_spin RECORD;
  v_new_streak INT;
  v_wallet RECORD;
  v_next_sc NUMERIC;
  v_next_unplayed NUMERIC;
BEGIN
  SELECT cooldown_until, streak_day
  INTO v_last_spin
  FROM public.daily_spins
  WHERE user_id = p_user_id
  ORDER BY spun_at DESC
  LIMIT 1;

  IF v_last_spin.cooldown_until IS NOT NULL AND v_last_spin.cooldown_until > NOW() THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', 'Daily spin cooldown is still active.',
      'cooldownUntil', v_last_spin.cooldown_until
    );
  END IF;

  v_new_streak := (COALESCE(v_last_spin.streak_day, 0) % 7) + 1;

  INSERT INTO public.daily_spins (user_id, prize_type, gc_amount, sc_amount, streak_day, cooldown_until)
  VALUES (p_user_id, p_prize_type, 0, p_sc_amount, v_new_streak, p_cooldown_until);

  IF p_sc_amount > 0 THEN
    SELECT id, sweeps_coins, sweeps_coins_unplayed
    INTO v_wallet
    FROM public.wallets
    WHERE user_id = p_user_id
    FOR UPDATE;

    IF v_wallet.id IS NOT NULL THEN
      v_next_sc := ROUND((v_wallet.sweeps_coins + p_sc_amount)::NUMERIC, 2);
      v_next_unplayed := ROUND((v_wallet.sweeps_coins_unplayed + p_sc_amount)::NUMERIC, 2);

      UPDATE public.wallets
      SET sweeps_coins = v_next_sc,
          sweeps_coins_unplayed = v_next_unplayed,
          updated_at = NOW()
      WHERE id = v_wallet.id;

      INSERT INTO public.ledger_entries (wallet_id, currency, amount, balance_after, reason, reference_id)
      VALUES (v_wallet.id, 'SC', p_sc_amount, v_next_sc, 'daily_spin', 'streak_day_' || v_new_streak::TEXT);
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'streak', v_new_streak,
    'cooldownUntil', p_cooldown_until
  );
END;
$$;
