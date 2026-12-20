CREATE TABLE IF NOT EXISTS owner_admin (
  id varchar(32) PRIMARY KEY DEFAULT 'owner',
  email varchar(160) NOT NULL UNIQUE,
  password_hash text NOT NULL,
  session_version integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO owner_admin (id, email, password_hash, session_version, updated_at)
SELECT id, email, password_hash, session_version, updated_at
FROM admin_settings
WHERE id = 'owner'
ON CONFLICT (id) DO NOTHING;
