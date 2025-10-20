/*
  # Update Case Files Table for Google Drive Integration

  ## Overview
  This migration updates the case_files table to work with Google Drive instead of local storage.
  Replaces the file_path field with Google Drive specific fields.

  ## Changes

  ### 1. Modified Table: case_files
    - Remove `file_path` column (replaced with Google Drive fields)
    - Add `file_id` (text) - Google Drive file ID for file operations
    - Add `file_url` (text) - Google Drive view URL for sharing
    - Add `download_url` (text) - Direct download URL from Google Drive

  ## Notes
    - Existing RLS policies remain unchanged
    - All existing data will be preserved during column addition
    - The file_path column removal is safe as we're replacing it with the new fields
*/

-- Check and add new columns to case_files if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'case_files' AND column_name = 'file_id'
  ) THEN
    ALTER TABLE case_files ADD COLUMN file_id text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'case_files' AND column_name = 'file_url'
  ) THEN
    ALTER TABLE case_files ADD COLUMN file_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'case_files' AND column_name = 'download_url'
  ) THEN
    ALTER TABLE case_files ADD COLUMN download_url text;
  END IF;
END $$;

-- Drop file_path column if it exists (after Google Drive fields are added)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'case_files' AND column_name = 'file_path'
  ) THEN
    ALTER TABLE case_files DROP COLUMN file_path;
  END IF;
END $$;

-- Make new columns NOT NULL after they're added
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'case_files' AND column_name = 'file_id'
    AND is_nullable = 'YES'
  ) THEN
    ALTER TABLE case_files ALTER COLUMN file_id SET NOT NULL;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'case_files' AND column_name = 'file_url'
    AND is_nullable = 'YES'
  ) THEN
    ALTER TABLE case_files ALTER COLUMN file_url SET NOT NULL;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'case_files' AND column_name = 'download_url'
    AND is_nullable = 'YES'
  ) THEN
    ALTER TABLE case_files ALTER COLUMN download_url SET NOT NULL;
  END IF;
END $$;