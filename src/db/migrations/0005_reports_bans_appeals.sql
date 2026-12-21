ALTER TABLE users
  ADD COLUMN IF NOT EXISTS account_status varchar(20) NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS ban_reason text,
  ADD COLUMN IF NOT EXISTS banned_at timestamptz;

UPDATE users
SET account_status = 'banned',
    banned_at = COALESCE(banned_at, created_at),
    ban_reason = COALESCE(ban_reason, 'تم إيقاف الحساب')
WHERE is_blocked = true
  AND (account_status <> 'banned' OR banned_at IS NULL OR ban_reason IS NULL);

CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reported_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_id uuid REFERENCES equipment(id) ON DELETE SET NULL,
  reason varchar(80) NOT NULL,
  details text NOT NULL,
  evidence_urls jsonb NOT NULL DEFAULT '[]'::jsonb,
  status varchar(20) NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  admin_note text
);
CREATE INDEX IF NOT EXISTS reports_reported_user_idx ON reports(reported_user_id, created_at);
CREATE INDEX IF NOT EXISTS reports_status_created_idx ON reports(status, created_at);
CREATE UNIQUE INDEX IF NOT EXISTS reports_one_open_per_pair_idx ON reports(reporter_id, reported_user_id) WHERE status = 'open';

CREATE TABLE IF NOT EXISTS appeals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ban_at timestamptz NOT NULL,
  message text NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  CONSTRAINT appeals_user_ban_unique UNIQUE (user_id, ban_at)
);
CREATE INDEX IF NOT EXISTS appeals_status_created_idx ON appeals(status, created_at);

CREATE TABLE IF NOT EXISTS account_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title varchar(180) NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz
);
CREATE INDEX IF NOT EXISTS account_notifications_user_created_idx ON account_notifications(user_id, created_at);
