-- Add action_type column to weather_update_likes table to differentiate between celebrate and advice
ALTER TABLE weather_update_likes 
ADD COLUMN action_type text NOT NULL DEFAULT 'celebrate';

-- Add check constraint to ensure valid action types
ALTER TABLE weather_update_likes 
ADD CONSTRAINT valid_action_type CHECK (action_type IN ('celebrate', 'advice'));