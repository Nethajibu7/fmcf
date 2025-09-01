-- Check existing storage policies and create missing ones for venture-images bucket
-- Policy for authenticated users to upload to venture-images bucket
CREATE POLICY "Users can upload to venture-images bucket" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'venture-images' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy for authenticated users to view files in venture-images bucket
CREATE POLICY "Users can view files in venture-images bucket" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'venture-images');

-- Policy for users to update their own files in venture-images bucket
CREATE POLICY "Users can update their own files in venture-images bucket" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'venture-images' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy for users to delete their own files in venture-images bucket
CREATE POLICY "Users can delete their own files in venture-images bucket" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'venture-images' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);