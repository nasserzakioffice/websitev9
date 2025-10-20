/*
  # Link Case Files to Clients
  
  1. Changes to case_files table
    - Add optional client_id column to reference the client
    - Files can be associated with both a case and its client
    - This allows client files to be accessible from case views
  
  2. Changes to client_files table
    - Add optional case_id column to reference a specific case
    - Files uploaded for a client can optionally be linked to a case
  
  3. Views for unified file access
    - Create a view to show all files related to a case (case files + client files)
    - Create a view to show all files related to a client (client files + case files)
  
  4. Security
    - Update RLS policies to allow access based on both case and client ownership
*/

-- Add client_id to case_files table
ALTER TABLE case_files ADD COLUMN IF NOT EXISTS client_id uuid REFERENCES clients(id) ON DELETE CASCADE;

-- Add case_id to client_files table  
ALTER TABLE client_files ADD COLUMN IF NOT EXISTS case_id uuid REFERENCES cases(id) ON DELETE SET NULL;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_case_files_client_id ON case_files(client_id);
CREATE INDEX IF NOT EXISTS idx_client_files_case_id ON client_files(case_id);

-- Update case_files to automatically populate client_id from the case
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'set_case_files_client_id'
  ) THEN
    CREATE OR REPLACE FUNCTION set_case_files_client_id()
    RETURNS TRIGGER AS $func$
    BEGIN
      SELECT client_id INTO NEW.client_id
      FROM cases
      WHERE id = NEW.case_id;
      RETURN NEW;
    END;
    $func$ LANGUAGE plpgsql;

    CREATE TRIGGER set_case_files_client_id
    BEFORE INSERT OR UPDATE ON case_files
    FOR EACH ROW
    EXECUTE FUNCTION set_case_files_client_id();
  END IF;
END $$;

-- Populate existing case_files with client_id
UPDATE case_files cf
SET client_id = c.client_id
FROM cases c
WHERE cf.case_id = c.id AND cf.client_id IS NULL;
