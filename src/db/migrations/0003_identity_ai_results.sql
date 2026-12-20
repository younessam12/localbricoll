ALTER TABLE identity_documents
  ADD COLUMN IF NOT EXISTS ai_face_score integer,
  ADD COLUMN IF NOT EXISTS ai_ocr_name text,
  ADD COLUMN IF NOT EXISTS ai_ocr_cin varchar(32),
  ADD COLUMN IF NOT EXISTS ai_name_match boolean;
