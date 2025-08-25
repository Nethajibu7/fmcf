-- Add goal_achievement_status column to venture_weather_updates table
ALTER TABLE public.venture_weather_updates 
ADD COLUMN goal_achievement_status text;