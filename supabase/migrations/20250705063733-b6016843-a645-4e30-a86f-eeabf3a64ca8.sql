
-- Create a table for venture weather updates
CREATE TABLE public.venture_weather_updates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  venture_name TEXT NOT NULL,
  caption TEXT NOT NULL,
  weather_status TEXT NOT NULL CHECK (weather_status IN ('sunny', 'cloudy', 'stormy')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add Row Level Security (RLS) to ensure users can only see their own weather updates
ALTER TABLE public.venture_weather_updates ENABLE ROW LEVEL SECURITY;

-- Create policy that allows users to SELECT their own weather updates
CREATE POLICY "Users can view their own weather updates" 
  ON public.venture_weather_updates 
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Create policy that allows users to INSERT their own weather updates
CREATE POLICY "Users can create their own weather updates" 
  ON public.venture_weather_updates 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Create policy that allows users to UPDATE their own weather updates
CREATE POLICY "Users can update their own weather updates" 
  ON public.venture_weather_updates 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Create policy that allows users to DELETE their own weather updates
CREATE POLICY "Users can delete their own weather updates" 
  ON public.venture_weather_updates 
  FOR DELETE 
  USING (auth.uid() = user_id);
