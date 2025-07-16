-- Add role column to profiles table for user type identification
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT;