-- First, clean up any existing data that doesn't meet the requirements
UPDATE public.onboarding_data
SET full_name = TRIM(full_name)
WHERE LENGTH(TRIM(full_name)) != LENGTH(full_name);

-- Delete rows with invalid full names (if any exist)
DELETE FROM public.onboarding_data
WHERE LENGTH(TRIM(full_name)) < 2 OR LENGTH(TRIM(full_name)) > 100;

-- Delete rows with invalid emails (if any exist)
DELETE FROM public.onboarding_data
WHERE email !~* '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$';

-- Now add the constraints
ALTER TABLE public.onboarding_data
  ADD CONSTRAINT onboarding_data_email_check
  CHECK (email ~* '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$');

ALTER TABLE public.onboarding_data
  ADD CONSTRAINT onboarding_data_full_name_check
  CHECK (LENGTH(TRIM(full_name)) >= 2 AND LENGTH(TRIM(full_name)) <= 100);

-- Add audit logging table
CREATE TABLE IF NOT EXISTS public.onboarding_data_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('insert', 'update', 'delete')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  data_snapshot JSONB
);

ALTER TABLE public.onboarding_data_audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role can access audit log"
  ON public.onboarding_data_audit_log
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Create rate limiting table
CREATE TABLE IF NOT EXISTS public.onboarding_rate_limit (
  user_id UUID PRIMARY KEY,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  last_attempt TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  locked_until TIMESTAMP WITH TIME ZONE
);

ALTER TABLE public.onboarding_rate_limit ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own rate limit status"
  ON public.onboarding_rate_limit
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Rate limiting function
CREATE OR REPLACE FUNCTION public.check_onboarding_rate_limit(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_attempt_count INTEGER;
  v_last_attempt TIMESTAMP WITH TIME ZONE;
  v_locked_until TIMESTAMP WITH TIME ZONE;
BEGIN
  SELECT attempt_count, last_attempt, locked_until
  INTO v_attempt_count, v_last_attempt, v_locked_until
  FROM public.onboarding_rate_limit
  WHERE user_id = p_user_id;
  
  IF NOT FOUND THEN
    INSERT INTO public.onboarding_rate_limit (user_id)
    VALUES (p_user_id);
    RETURN true;
  END IF;
  
  IF v_locked_until IS NOT NULL AND v_locked_until > now() THEN
    RAISE EXCEPTION 'Rate limit exceeded. Please try again later.';
  END IF;
  
  IF v_last_attempt < now() - INTERVAL '1 hour' THEN
    UPDATE public.onboarding_rate_limit
    SET attempt_count = 1, last_attempt = now(), locked_until = NULL
    WHERE user_id = p_user_id;
    RETURN true;
  END IF;
  
  IF v_attempt_count >= 10 THEN
    UPDATE public.onboarding_rate_limit
    SET locked_until = now() + INTERVAL '1 hour'
    WHERE user_id = p_user_id;
    RAISE EXCEPTION 'Too many onboarding attempts. Please try again in 1 hour.';
  END IF;
  
  UPDATE public.onboarding_rate_limit
  SET attempt_count = attempt_count + 1, last_attempt = now()
  WHERE user_id = p_user_id;
  
  RETURN true;
END;
$$;

-- Audit trigger function
CREATE OR REPLACE FUNCTION public.audit_onboarding_data()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.onboarding_data_audit_log (user_id, action, data_snapshot)
  VALUES (
    COALESCE(NEW.user_id, OLD.user_id),
    LOWER(TG_OP),
    CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE to_jsonb(NEW) END
  );
  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER audit_onboarding_data_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.onboarding_data
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_onboarding_data();