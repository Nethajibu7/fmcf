-- Add equity_range field to ventures table
ALTER TABLE public.ventures 
ADD COLUMN equity_range TEXT;