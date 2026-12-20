ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS announcement_link text,
  ADD COLUMN IF NOT EXISTS announcement_ends_at timestamptz,
  ADD COLUMN IF NOT EXISTS announcement_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS announcement_translations jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS promo_banners jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS promo_banners_configured boolean NOT NULL DEFAULT false;

UPDATE site_settings
SET announcement_enabled = true
WHERE announcement_text IS NOT NULL AND btrim(announcement_text) <> '';
