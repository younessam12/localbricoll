ALTER TABLE identity_documents
  ADD COLUMN IF NOT EXISTS document_type varchar(20) NOT NULL DEFAULT 'id_card';

ALTER TABLE identity_documents
  ALTER COLUMN id_back_url DROP NOT NULL;

UPDATE identity_documents
SET document_type = 'id_card'
WHERE document_type IS NULL OR document_type = '';
