-- Create weather_card_likes table for storing user likes on weather updates
CREATE TABLE public.weather_card_likes (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  weather_update_id uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id, weather_update_id)
);

-- Enable Row Level Security
ALTER TABLE public.weather_card_likes ENABLE ROW LEVEL SECURITY;

-- Create policies for weather_card_likes
CREATE POLICY "Anyone can view weather card likes"
ON public.weather_card_likes
FOR SELECT
USING (true);

CREATE POLICY "Users can create their own weather card likes"
ON public.weather_card_likes
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own weather card likes"
ON public.weather_card_likes
FOR DELETE
USING (auth.uid() = user_id);