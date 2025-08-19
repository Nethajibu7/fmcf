-- Create weather_update_likes table for tracking likes on weather updates
CREATE TABLE public.weather_update_likes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  weather_update_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, weather_update_id)
);

-- Enable Row Level Security
ALTER TABLE public.weather_update_likes ENABLE ROW LEVEL SECURITY;

-- Create policies for weather update likes
CREATE POLICY "Anyone can view weather update likes" 
ON public.weather_update_likes 
FOR SELECT 
USING (true);

CREATE POLICY "Users can create their own weather update likes" 
ON public.weather_update_likes 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own weather update likes" 
ON public.weather_update_likes 
FOR DELETE 
USING (auth.uid() = user_id);