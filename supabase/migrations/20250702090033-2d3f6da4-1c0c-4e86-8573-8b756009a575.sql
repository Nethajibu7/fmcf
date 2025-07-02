
-- Add role column to the onboarding_data table to store user's selected role
ALTER TABLE public.onboarding_data
ADD COLUMN role TEXT;
