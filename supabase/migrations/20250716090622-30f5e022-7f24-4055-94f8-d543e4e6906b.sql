-- Create a function to sync onboarding data to profiles table
CREATE OR REPLACE FUNCTION public.sync_onboarding_to_profiles()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Insert or update profile with onboarding data
  INSERT INTO public.profiles (
    id, 
    full_name, 
    email, 
    role,
    created_at, 
    updated_at
  )
  VALUES (
    NEW.user_id,
    NEW.full_name,
    NEW.email,
    NEW.role,
    NOW(),
    NOW()
  )
  ON CONFLICT (id) 
  DO UPDATE SET
    full_name = NEW.full_name,
    email = NEW.email,
    role = NEW.role,
    updated_at = NOW();
    
  RETURN NEW;
END;
$$;

-- Create trigger to automatically sync onboarding data to profiles
CREATE TRIGGER trigger_sync_onboarding_to_profiles
  AFTER INSERT OR UPDATE ON public.onboarding_data
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_onboarding_to_profiles();

-- Update the existing onboarding_data table to ensure role and phone are properly stored
-- Add phone_number with country code support if needed
DO $$
BEGIN
  -- Check if we need to add any missing columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                WHERE table_name = 'onboarding_data' AND column_name = 'country_code') THEN
    ALTER TABLE public.onboarding_data ADD COLUMN country_code TEXT DEFAULT '+1';
  END IF;
END $$;