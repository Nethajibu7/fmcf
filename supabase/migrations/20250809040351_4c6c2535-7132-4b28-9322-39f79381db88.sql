-- Update the weather_status check constraint to include 'rainy'
ALTER TABLE public.venture_weather_updates 
DROP CONSTRAINT IF EXISTS venture_weather_updates_weather_status_check;

ALTER TABLE public.venture_weather_updates 
ADD CONSTRAINT venture_weather_updates_weather_status_check 
CHECK (weather_status = ANY (ARRAY['sunny'::text, 'cloudy'::text, 'stormy'::text, 'rainy'::text]));