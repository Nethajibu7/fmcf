-- Ensure the venture_weather_updates table exists and supports all weather types
-- This will create the table if it doesn't exist, or skip if it does

CREATE TABLE IF NOT EXISTS public.venture_weather_updates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  venture_name TEXT NOT NULL,
  caption TEXT NOT NULL,
  weather_status TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.venture_weather_updates ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist and recreate them
DROP POLICY IF EXISTS "Anyone can view all weather updates" ON public.venture_weather_updates;
DROP POLICY IF EXISTS "Users can create their own weather updates" ON public.venture_weather_updates;
DROP POLICY IF EXISTS "Users can update their own weather updates" ON public.venture_weather_updates;
DROP POLICY IF EXISTS "Users can delete their own weather updates" ON public.venture_weather_updates;

-- Create policies for weather updates
CREATE POLICY "Anyone can view all weather updates" 
ON public.venture_weather_updates 
FOR SELECT 
USING (true);

CREATE POLICY "Users can create their own weather updates" 
ON public.venture_weather_updates 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own weather updates" 
ON public.venture_weather_updates 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own weather updates" 
ON public.venture_weather_updates 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_weather_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
NEW.updated_at = now();
RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates
DROP TRIGGER IF EXISTS update_weather_updates_updated_at ON public.venture_weather_updates;
CREATE TRIGGER update_weather_updates_updated_at
BEFORE UPDATE ON public.venture_weather_updates
FOR EACH ROW
EXECUTE FUNCTION public.update_weather_updated_at_column();