-- Create a function to get roles for a specific email address
CREATE OR REPLACE FUNCTION public.get_roles_for_email(email_address text)
RETURNS TABLE(role text, user_id uuid)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  RETURN QUERY
  SELECT ur.role, ur.user_id
  FROM public.user_roles ur
  JOIN auth.users au ON ur.user_id = au.id
  WHERE au.email = email_address;
END;
$$;