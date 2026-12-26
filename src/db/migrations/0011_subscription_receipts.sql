ALTER TABLE users
  ADD COLUMN IF NOT EXISTS subscription_start_at timestamptz;

ALTER TABLE subscription_requests
  ADD COLUMN IF NOT EXISTS payment_method varchar(40),
  ADD COLUMN IF NOT EXISTS receipt_reference text,
  ADD COLUMN IF NOT EXISTS subscription_start_at timestamptz,
  ADD COLUMN IF NOT EXISTS rejection_reason text,
  ADD COLUMN IF NOT EXISTS duration_months integer,
  ADD COLUMN IF NOT EXISTS price_mad integer;

ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS plan_prices jsonb NOT NULL DEFAULT '{"1":99,"3":249,"6":449,"12":799}'::jsonb;
