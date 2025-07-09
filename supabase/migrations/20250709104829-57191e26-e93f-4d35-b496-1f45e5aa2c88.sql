
-- Update the venture_confessions table to allow up to 600 characters
ALTER TABLE public.venture_confessions 
DROP CONSTRAINT IF EXISTS venture_confessions_message_check;

ALTER TABLE public.venture_confessions 
ADD CONSTRAINT venture_confessions_message_check 
CHECK (length(message) <= 600);
