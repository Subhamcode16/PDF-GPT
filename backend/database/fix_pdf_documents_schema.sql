-- Fix PDF Documents Schema and Apply Trigger
-- Run this in Supabase SQL Editor

-- 1. Ensure pdf_documents table exists and has correct columns
CREATE TABLE IF NOT EXISTS pdf_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Add columns if they don't exist
DO $$
BEGIN
    -- Add bot_id
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'pdf_documents' AND column_name = 'bot_id') THEN
        ALTER TABLE pdf_documents ADD COLUMN bot_id UUID REFERENCES chatbots(id) ON DELETE CASCADE;
    END IF;

    -- Add file_name
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'pdf_documents' AND column_name = 'file_name') THEN
        ALTER TABLE pdf_documents ADD COLUMN file_name TEXT;
    END IF;

    -- Add file_path
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'pdf_documents' AND column_name = 'file_path') THEN
        ALTER TABLE pdf_documents ADD COLUMN file_path TEXT;
    END IF;

    -- Add file_size
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'pdf_documents' AND column_name = 'file_size') THEN
        ALTER TABLE pdf_documents ADD COLUMN file_size BIGINT;
    END IF;

    -- Add processing_status
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'pdf_documents' AND column_name = 'processing_status') THEN
        ALTER TABLE pdf_documents ADD COLUMN processing_status TEXT DEFAULT 'uploaded';
    END IF;

    -- Add error_message
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'pdf_documents' AND column_name = 'error_message') THEN
        ALTER TABLE pdf_documents ADD COLUMN error_message TEXT;
    END IF;

    -- Add page_count
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'pdf_documents' AND column_name = 'page_count') THEN
        ALTER TABLE pdf_documents ADD COLUMN page_count INTEGER;
    END IF;
END $$;

-- 3. Create Indexes
CREATE INDEX IF NOT EXISTS pdf_documents_bot_id_idx ON pdf_documents(bot_id);

-- 4. Enable RLS
ALTER TABLE pdf_documents ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies
DROP POLICY IF EXISTS "Users can view own bot files" ON pdf_documents;
CREATE POLICY "Users can view own bot files"
ON pdf_documents
FOR SELECT
USING (
    bot_id IN (
        SELECT id FROM chatbots WHERE user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Users can upload files to own bot" ON pdf_documents;
CREATE POLICY "Users can upload files to own bot"
ON pdf_documents
FOR INSERT
WITH CHECK (
    bot_id IN (
        SELECT id FROM chatbots WHERE user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Users can delete own bot files" ON pdf_documents;
CREATE POLICY "Users can delete own bot files"
ON pdf_documents
FOR DELETE
USING (
    bot_id IN (
        SELECT id FROM chatbots WHERE user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Service role has full access to files" ON pdf_documents;
CREATE POLICY "Service role has full access to files"
ON pdf_documents
FOR ALL
TO service_role
USING (true);

-- 6. Apply Trigger for PDF Count

-- Function to update bot PDF count
CREATE OR REPLACE FUNCTION update_bot_pdf_count()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the chatbot's pdf_count based on actual PDF documents
  UPDATE chatbots
  SET pdf_count = (
    SELECT COUNT(*) 
    FROM pdf_documents 
    WHERE bot_id = COALESCE(NEW.bot_id, OLD.bot_id)
  )
  WHERE id = COALESCE(NEW.bot_id, OLD.bot_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update PDF count on INSERT
DROP TRIGGER IF EXISTS update_pdf_count_on_insert ON pdf_documents;
CREATE TRIGGER update_pdf_count_on_insert
AFTER INSERT ON pdf_documents
FOR EACH ROW
EXECUTE FUNCTION update_bot_pdf_count();

-- Trigger to auto-update PDF count on DELETE
DROP TRIGGER IF EXISTS update_pdf_count_on_delete ON pdf_documents;
CREATE TRIGGER update_pdf_count_on_delete
AFTER DELETE ON pdf_documents
FOR EACH ROW
EXECUTE FUNCTION update_bot_pdf_count();

-- Optional: One-time update to fix existing bots
UPDATE chatbots
SET pdf_count = (
  SELECT COUNT(*) 
  FROM pdf_documents 
  WHERE pdf_documents.bot_id = chatbots.id
);
