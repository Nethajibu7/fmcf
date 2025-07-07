
-- Add the missing profile fields to the profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS tagline TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS looking_for TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS venture_status TEXT[];
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS what_i_look_for TEXT[];
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS value_i_add TEXT[];
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS portfolio_highlights JSONB;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS equity_expectations TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS location_city TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS remote_preference TEXT;
