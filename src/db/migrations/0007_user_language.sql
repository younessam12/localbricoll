ALTER TABLE users
  ADD COLUMN IF NOT EXISTS language varchar(2) NOT NULL DEFAULT 'ar';

UPDATE users
SET language = 'ar'
WHERE language IS NULL OR language NOT IN ('ar', 'en', 'fr');
