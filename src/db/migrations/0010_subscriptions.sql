ALTER TABLE users
  ADD COLUMN IF NOT EXISTS plan varchar(20) NOT NULL DEFAULT 'free',
  ADD COLUMN IF NOT EXISTS subscription_status varchar(20) NOT NULL DEFAULT 'inactive',
  ADD COLUMN IF NOT EXISTS subscription_end_at timestamptz;

UPDATE users
SET plan = 'free',
    subscription_status = 'inactive',
    subscription_end_at = NULL
WHERE plan IS NULL
   OR plan NOT IN ('free', 'pro')
   OR (plan = 'pro' AND (subscription_end_at IS NULL OR subscription_end_at <= now()));

CREATE TABLE IF NOT EXISTS subscription_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan varchar(20) NOT NULL DEFAULT 'pro',
  status varchar(20) NOT NULL DEFAULT 'pending',
  requested_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by_id uuid REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS subscription_requests_user_idx ON subscription_requests(user_id);
CREATE INDEX IF NOT EXISTS subscription_requests_status_idx ON subscription_requests(status);
