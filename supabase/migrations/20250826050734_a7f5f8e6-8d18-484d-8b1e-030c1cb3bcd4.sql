-- Add equity_range column to pitchdeck_slides table
ALTER TABLE public.pitchdeck_slides 
ADD COLUMN equity_range text;