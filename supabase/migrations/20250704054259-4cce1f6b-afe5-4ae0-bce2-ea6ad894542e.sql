
-- Create pitchdeck_slides table to store venture card data
CREATE TABLE public.pitchdeck_slides (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  venture_name TEXT NOT NULL,
  logo_url TEXT,
  category TEXT NOT NULL,
  description TEXT,
  market_share TEXT NOT NULL,
  stage TEXT NOT NULL,
  ask TEXT NOT NULL,
  background_color TEXT NOT NULL DEFAULT '#4F46E5',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.pitchdeck_slides ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own pitchdeck slides" 
  ON public.pitchdeck_slides 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own pitchdeck slides" 
  ON public.pitchdeck_slides 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own pitchdeck slides" 
  ON public.pitchdeck_slides 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own pitchdeck slides" 
  ON public.pitchdeck_slides 
  FOR DELETE 
  USING (auth.uid() = user_id);
