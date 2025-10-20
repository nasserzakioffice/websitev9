/*
  # Legal Case Manager Database Schema

  ## Overview
  Complete database schema for a legal case management system with client tracking,
  case management, session scheduling, and file management capabilities.

  ## New Tables

  ### 1. clients
  Stores client information for the legal practice
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid, references auth.users) - Links client to authenticated user
  - `name` (text) - Client's full name
  - `email` (text) - Client's email address
  - `phone` (text) - Client's phone number
  - `address` (text) - Client's physical address
  - `notes` (text) - Additional notes about the client
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record last update timestamp

  ### 2. cases
  Tracks legal cases linked to clients
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid, references auth.users) - Links case to authenticated user
  - `client_id` (uuid, references clients) - Links case to client
  - `title` (text) - Case title
  - `case_number` (text) - Unique case number/identifier
  - `case_type` (text) - Type of case (Criminal, Civil, Family, Corporate, etc.)
  - `status` (text) - Current status (Active, Pending, Closed, Won, Lost)
  - `description` (text) - Detailed case description
  - `opened_date` (date) - Date case was opened
  - `closed_date` (date) - Date case was closed (nullable)
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record last update timestamp

  ### 3. sessions
  Tracks appointments and meetings for cases
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid, references auth.users) - Links session to authenticated user
  - `case_id` (uuid, references cases) - Links session to case
  - `title` (text) - Session title
  - `session_type` (text) - Type (Consultation, Court Hearing, Meeting, Phone Call)
  - `scheduled_date` (timestamptz) - Scheduled date and time
  - `duration_minutes` (integer) - Duration in minutes
  - `location` (text) - Meeting location or virtual link
  - `notes` (text) - Session notes
  - `status` (text) - Status (Scheduled, Completed, Cancelled, Rescheduled)
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record last update timestamp

  ### 4. case_files
  Tracks files uploaded for cases (stored in Supabase Storage)
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid, references auth.users) - Links file to authenticated user
  - `case_id` (uuid, references cases) - Links file to case
  - `filename` (text) - Original filename
  - `file_path` (text) - Path in Supabase Storage
  - `file_type` (text) - MIME type
  - `file_size` (bigint) - File size in bytes
  - `category` (text) - File category (Document, Evidence, Contract, Court Filing, Other)
  - `description` (text) - File description
  - `created_at` (timestamptz) - Upload timestamp
  - `updated_at` (timestamptz) - Record last update timestamp

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Policies ensure users can only access their own data
  - All tables restrict access to authenticated users only
  - Separate policies for SELECT, INSERT, UPDATE, and DELETE operations

  ## Important Notes
  1. All tables are linked to auth.users via user_id for single-user access control
  2. Foreign key constraints ensure data integrity
  3. Timestamps track record creation and updates
  4. All policies verify both authentication and ownership
*/

-- Create clients table
CREATE TABLE IF NOT EXISTS clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  email text,
  phone text,
  address text,
  notes text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create cases table
CREATE TABLE IF NOT EXISTS cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  case_number text NOT NULL,
  case_type text NOT NULL DEFAULT 'General',
  status text NOT NULL DEFAULT 'Active',
  description text,
  opened_date date DEFAULT CURRENT_DATE NOT NULL,
  closed_date date,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create sessions table
CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  case_id uuid REFERENCES cases(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  session_type text NOT NULL DEFAULT 'Meeting',
  scheduled_date timestamptz NOT NULL,
  duration_minutes integer DEFAULT 60 NOT NULL,
  location text,
  notes text,
  status text NOT NULL DEFAULT 'Scheduled',
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create case_files table
CREATE TABLE IF NOT EXISTS case_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  case_id uuid REFERENCES cases(id) ON DELETE CASCADE NOT NULL,
  filename text NOT NULL,
  file_path text NOT NULL,
  file_type text NOT NULL,
  file_size bigint NOT NULL,
  category text NOT NULL DEFAULT 'Document',
  description text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON clients(user_id);
CREATE INDEX IF NOT EXISTS idx_cases_user_id ON cases(user_id);
CREATE INDEX IF NOT EXISTS idx_cases_client_id ON cases(client_id);
CREATE INDEX IF NOT EXISTS idx_cases_status ON cases(status);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_case_id ON sessions(case_id);
CREATE INDEX IF NOT EXISTS idx_sessions_scheduled_date ON sessions(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_case_files_user_id ON case_files(user_id);
CREATE INDEX IF NOT EXISTS idx_case_files_case_id ON case_files(case_id);

-- Enable Row Level Security
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE case_files ENABLE ROW LEVEL SECURITY;

-- Clients policies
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

-- Cases policies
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

-- Sessions policies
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

-- Case files policies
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

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers to all tables
CREATE TRIGGER update_clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cases_updated_at
  BEFORE UPDATE ON cases
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sessions_updated_at
  BEFORE UPDATE ON sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_case_files_updated_at
  BEFORE UPDATE ON case_files
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();