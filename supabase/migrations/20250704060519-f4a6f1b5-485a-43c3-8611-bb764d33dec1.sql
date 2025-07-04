
-- Create storage bucket for pitchdeck images
INSERT INTO storage.buckets (id, name, public)
VALUES ('pitchdeck-images', 'pitchdeck-images', true);

-- Create storage policies for the bucket
CREATE POLICY "Allow public access to pitchdeck images"
ON storage.objects FOR SELECT
USING (bucket_id = 'pitchdeck-images');

CREATE POLICY "Allow authenticated users to upload pitchdeck images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'pitchdeck-images' AND auth.role() = 'authenticated');

CREATE POLICY "Allow users to update their own pitchdeck images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'pitchdeck-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Allow users to delete their own pitchdeck images"
ON storage.objects FOR DELETE
USING (bucket_id = 'pitchdeck-images' AND auth.uid()::text = (storage.foldername(name))[1]);
