-- Check if policies exist first, then create if they don't
DO $$
BEGIN
  -- Create storage policies for venture images if they don't exist
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Users can view venture images'
  ) THEN
    CREATE POLICY "Users can view venture images" 
    ON storage.objects 
    FOR SELECT 
    USING (bucket_id = 'venture-images');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Users can upload their own venture images'
  ) THEN
    CREATE POLICY "Users can upload their own venture images" 
    ON storage.objects 
    FOR INSERT 
    WITH CHECK (bucket_id = 'venture-images' AND auth.uid()::text = (storage.foldername(name))[1]);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Users can update their own venture images'
  ) THEN
    CREATE POLICY "Users can update their own venture images" 
    ON storage.objects 
    FOR UPDATE 
    USING (bucket_id = 'venture-images' AND auth.uid()::text = (storage.foldername(name))[1]);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Users can delete their own venture images'
  ) THEN
    CREATE POLICY "Users can delete their own venture images" 
    ON storage.objects 
    FOR DELETE 
    USING (bucket_id = 'venture-images' AND auth.uid()::text = (storage.foldername(name))[1]);
  END IF;
END $$;