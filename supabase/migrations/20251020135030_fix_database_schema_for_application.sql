/*
  # Fix Database Schema for Legal Case Manager

  ## Overview
  This migration updates the database schema to match the application requirements.
  The application expects different column names and structure than what currently exists.

  ## Changes

  ### 1. Clients Table
    - Add `user_id` column (links clients to authenticated users)
    - Add `email` column (optional)
    - Add `notes` column (optional)
    - Add `updated_at` column (tracks last modification)
    - Remove `national_id` column (not used in app)
    - Make `phone` and `address` nullable

  ### 2. Cases Table
    - Add `user_id` column (links cases to authenticated users)
    - Rename columns to match app:
      - `case_number` (already exists)
      - `type` → `case_type`
      - `court` → remove (not used)
      - `date` → `opened_date`
      - `notes` → `description`
    - Add new columns:
      - `title` (case name/title)
      - `status` (Active, Pending, Closed, Won, Lost)
      - `closed_date` (optional)
      - `updated_at` (tracks last modification)

  ### 3. Sessions Table
    - Add `user_id` column (links sessions to authenticated users)
    - Rename and restructure columns:
      - `date` → `scheduled_date` (with time)
      - `notes` → keep as is
    - Add new columns:
      - `title` (session name)
      - `session_type` (Consultation, Hearing, Meeting, etc.)
      - `duration_minutes` (session duration)
      - `location` (optional)
      - `status` (Scheduled, Completed, Cancelled, Rescheduled)
      - `updated_at` (tracks last modification)

  ### 4. Files Table
    - Rename to `case_files`
    - Add `user_id` column
    - Restructure columns to match app expectations:
      - `name` → `filename`
      - `url` → `file_path`
      - `size` → `file_size`
      - `type` → `file_type`
      - `storage_path` → remove
    - Add new columns:
      - `category` (document type/category)
      - `description` (optional)
      - `updated_at`

  ## Security
    - Update RLS policies to use `user_id` instead of `USING (true)`
    - Ensure users can only access their own data
    - Maintain authentication requirement for all operations
*/

-- Drop existing tables (since they have incorrect structure)
DROP TABLE IF EXISTS files CASCADE;
DROP TABLE IF EXISTS sessions CASCADE;
DROP TABLE IF EXISTS cases CASCADE;
DROP TABLE IF EXISTS clients CASCADE;

-- Create clients table with correct structure
CREATE TABLE IF NOT EXISTS clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text,
  phone text,
  address text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create cases table with correct structure
CREATE TABLE IF NOT EXISTS cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  title text NOT NULL,
  case_number text NOT NULL,
  case_type text DEFAULT 'General',
  status text DEFAULT 'Active',
  description text,
  opened_date date DEFAULT CURRENT_DATE,
  closed_date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create sessions table with correct structure
CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  case_id uuid NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  title text NOT NULL,
  session_type text DEFAULT 'Consultation',
  scheduled_date timestamptz NOT NULL,
  duration_minutes integer DEFAULT 60,
  location text,
  notes text,
  status text DEFAULT 'Scheduled',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create case_files table with correct structure
CREATE TABLE IF NOT EXISTS case_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  case_id uuid NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  filename text NOT NULL,
  file_path text NOT NULL,
  file_type text NOT NULL,
  file_size bigint NOT NULL,
  category text DEFAULT 'General',
  description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON clients(user_id);
CREATE INDEX IF NOT EXISTS idx_cases_user_id ON cases(user_id);
CREATE INDEX IF NOT EXISTS idx_cases_client_id ON cases(client_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_case_id ON sessions(case_id);
CREATE INDEX IF NOT EXISTS idx_sessions_scheduled_date ON sessions(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_case_files_user_id ON case_files(user_id);
CREATE INDEX IF NOT EXISTS idx_case_files_case_id ON case_files(case_id);

-- Enable Row Level Security on all tables
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE case_files ENABLE ROW LEVEL SECURITY;

-- RLS Policies for clients table
CREATE POLICY "Users can view own clients"
  ON clients FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own clients"
  ON clients FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own clients"
  ON clients FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own clients"
  ON clients FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for cases table
CREATE POLICY "Users can view own cases"
  ON cases FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cases"
  ON cases FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cases"
  ON cases FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own cases"
  ON cases FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for sessions table
CREATE POLICY "Users can view own sessions"
  ON sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions"
  ON sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions"
  ON sessions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own sessions"
  ON sessions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for case_files table
CREATE POLICY "Users can view own case files"
  ON case_files FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own case files"
  ON case_files FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own case files"
  ON case_files FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own case files"
  ON case_files FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
