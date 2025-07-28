-- Create function to get user roles by email
CREATE OR REPLACE FUNCTION public.get_roles_for_email(email_address text)
RETURNS TABLE(role text, user_id uuid)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  RETURN QUERY
  SELECT 'founder' AS role, f.user_id
  FROM public.founders f
  JOIN auth.users au ON f.user_id = au.id
  WHERE au.email = email_address
  
  UNION ALL
  
  SELECT 'cofounder' AS role, c.user_id
  FROM public.cofounders c
  JOIN auth.users au ON c.user_id = au.id
  WHERE au.email = email_address
  
  UNION ALL
  
  SELECT 'investor' AS role, i.user_id
  FROM public.investors i
  JOIN auth.users au ON i.user_id = au.id
  WHERE au.email = email_address;
END;
$$;