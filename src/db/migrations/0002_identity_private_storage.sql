ALTER TABLE users
  ADD COLUMN IF NOT EXISTS identity_status varchar(20) NOT NULL DEFAULT 'unverified',
  ADD COLUMN IF NOT EXISTS identity_submitted_at timestamptz,
  ADD COLUMN IF NOT EXISTS identity_reviewed_at timestamptz,
  ADD COLUMN IF NOT EXISTS identity_rejection_reason text,
  ADD COLUMN IF NOT EXISTS identity_notice_seen_at timestamptz;

CREATE TABLE IF NOT EXISTS identity_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  id_front_url text NOT NULL,
  id_back_url text NOT NULL,
  selfie_url text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS identity_documents_created_idx ON identity_documents(created_at);

UPDATE users
SET identity_status = verification_status,
    identity_rejection_reason = verification_rejection_reason,
    identity_reviewed_at = verified_at
WHERE identity_status = 'unverified' AND verification_status <> 'unverified';
