-- 99sweepstakes.com - Update redemption limits (Min 10, Max 300) and supported payout methods

ALTER TABLE public.redemptions DROP CONSTRAINT IF EXISTS redemptions_amount_sc_check;
ALTER TABLE public.redemptions ADD CONSTRAINT redemptions_amount_sc_check CHECK (amount_sc >= 10.00 AND amount_sc <= 300.00);

ALTER TABLE public.redemptions DROP CONSTRAINT IF EXISTS redemptions_method_check;
ALTER TABLE public.redemptions ADD CONSTRAINT redemptions_method_check CHECK (method IN (
  'cash_app',
  'chime',
  'paypal',
  'zelle',
  'venmo',
  'crypto_usdt',
  'crypto_btc',
  'bank_transfer'
));
