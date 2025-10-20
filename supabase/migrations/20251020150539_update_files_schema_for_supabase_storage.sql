/*
  # Update File Storage Schema for Supabase Storage

  1. Changes to case_files table
    - Replace file_id with file_path (storage path)
    - Replace download_url with single file_url (public URL)
    - Keep file_url for public access
  
  2. Changes to client_files table
    - Same changes as case_files
  
  3. Data Migration
    - Existing data will be preserved but file_id and download_url columns will be removed
    - Users will need to re-upload files
*/

-- Update case_files table
ALTER TABLE case_files DROP COLUMN IF EXISTS file_id;
ALTER TABLE case_files DROP COLUMN IF EXISTS download_url;
ALTER TABLE case_files ADD COLUMN IF NOT EXISTS file_path text;

-- Update client_files table
ALTER TABLE client_files DROP COLUMN IF EXISTS file_id;
ALTER TABLE client_files DROP COLUMN IF EXISTS download_url;
ALTER TABLE client_files ADD COLUMN IF NOT EXISTS file_path text;
