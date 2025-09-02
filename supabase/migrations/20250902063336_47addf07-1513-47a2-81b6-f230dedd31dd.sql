-- Remove the business_model column and add two new columns
ALTER TABLE public.ventures 
DROP COLUMN IF EXISTS business_model;

ALTER TABLE public.ventures 
ADD COLUMN stage_of_venture TEXT,
ADD COLUMN current_team TEXT;