/*
  # Add Client Files Table

  ## Overview
  This migration creates a new table to store files that are attached directly to clients
  (not associated with a specific case).

  ## Changes

  ### 1. New Table: client_files
    - `id` (uuid, primary key)
    - `user_id` (uuid, references auth.users) - the owner of the file
    - `client_id` (uuid, references clients) - the client this file belongs to
    - `filename` (text) - original filename
    - `file_id` (text) - Google Drive file ID
    - `file_url` (text) - Google Drive file URL
    - `download_url` (text) - direct download URL
    - `file_type` (text) - MIME type of the file
    - `file_size` (bigint) - file size in bytes
    - `category` (text) - file category (ID Document, Contract, etc.)
    - `description` (text, nullable) - optional description
    - `created_at` (timestamptz) - when the file was uploaded
    - `updated_at` (timestamptz) - when the file record was last updated

  ## Security
    - Enable RLS on client_files table
    - Users can only access files for their own clients
    - Full CRUD policies for authenticated users
*/

-- Create client_files table
CREATE TABLE IF NOT EXISTS client_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  filename text NOT NULL,
  file_id text NOT NULL,
  file_url text NOT NULL,
  download_url text NOT NULL,
  file_type text NOT NULL,
  file_size bigint NOT NULL,
  category text DEFAULT 'General',
  description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_client_files_user_id ON client_files(user_id);
CREATE INDEX IF NOT EXISTS idx_client_files_client_id ON client_files(client_id);

-- Enable Row Level Security
ALTER TABLE client_files ENABLE ROW LEVEL SECURITY;

-- RLS Policies for client_files
CREATE POLICY "Users can view own client files"
  ON client_files FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own client files"
  ON client_files FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own client files"
  ON client_files FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own client files"
  ON client_files FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
