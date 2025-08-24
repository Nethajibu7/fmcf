-- Create storage bucket for venture images
INSERT INTO storage.buckets (id, name, public) VALUES ('venture-images', 'venture-images', true);

-- Create policies for venture image uploads
CREATE POLICY "Users can view venture images" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'venture-images');

CREATE POLICY "Users can upload their own venture images" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'venture-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own venture images" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'venture-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own venture images" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'venture-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Add logo_url column to ventures table if it doesn't exist
ALTER TABLE ventures ADD COLUMN IF NOT EXISTS logo_url TEXT;