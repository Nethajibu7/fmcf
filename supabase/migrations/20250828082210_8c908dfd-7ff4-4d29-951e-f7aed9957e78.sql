-- Create weather_updates table
CREATE TABLE public.weather_updates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  venture_id UUID NOT NULL,
  achieved_goal TEXT NOT NULL,
  caption TEXT NOT NULL,
  weather_status TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.weather_updates ENABLE ROW LEVEL SECURITY;

-- Create policies for weather_updates
CREATE POLICY "Authenticated users can view weather updates" 
ON public.weather_updates 
FOR SELECT 
USING (true);

CREATE POLICY "Users can create their own weather updates" 
ON public.weather_updates 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own weather updates" 
ON public.weather_updates 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own weather updates" 
ON public.weather_updates 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_weather_updates_updated_at
BEFORE UPDATE ON public.weather_updates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();