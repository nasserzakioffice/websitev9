/*
  # Fix Storage Bucket Public Access
  
  1. Changes
    - Update case-files bucket to be public for file downloads
    - Add storage policies for authenticated users to upload/delete files
    - Allow public read access for all files
  
  2. Security
    - Only authenticated users can upload files
    - Only file owners can delete their files
    - Public read access for downloads
*/

-- Update bucket to be public
UPDATE storage.buckets
SET public = true
WHERE id = 'case-files';

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow authenticated users to upload files" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to delete own files" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read access" ON storage.objects;

-- Allow authenticated users to upload files to their own folder
CREATE POLICY "Allow authenticated users to upload files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'case-files' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to delete their own files
CREATE POLICY "Allow users to delete own files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'case-files' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow public read access for downloads
CREATE POLICY "Allow public read access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'case-files');
