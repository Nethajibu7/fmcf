
-- Add a column to store questionnaire answers as JSON
ALTER TABLE public.onboarding_data 
ADD COLUMN questionnaire_answers JSONB;
