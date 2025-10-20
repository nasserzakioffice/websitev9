/*
  # Create Supabase Storage Bucket for File Uploads

  1. Storage Setup
    - Create a public storage bucket named 'case-files' for storing all file uploads
    - Enable public access for file downloads
  
  2. Security
    - Storage policies will be managed through Supabase dashboard
*/

-- Create storage bucket for case and client files
INSERT INTO storage.buckets (id, name, public)
VALUES ('case-files', 'case-files', true)
ON CONFLICT (id) DO NOTHING;
