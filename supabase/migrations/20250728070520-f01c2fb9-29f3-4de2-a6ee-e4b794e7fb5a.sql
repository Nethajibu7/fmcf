-- Create function to get registered roles for an email
CREATE OR REPLACE FUNCTION public.get_roles_for_email(email_address TEXT)
RETURNS TABLE(role TEXT, user_id UUID)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN QUERY
  SELECT ur.role, ur.user_id
  FROM public.user_roles ur
  JOIN auth.users au ON ur.user_id = au.id
  WHERE au.email = email_address;
END;
$$;