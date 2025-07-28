-- Create function to get all roles for a user by checking role-specific tables
CREATE OR REPLACE FUNCTION public.get_user_roles_from_tables(user_uuid uuid)
RETURNS TABLE(role text) AS $$
BEGIN
  RETURN QUERY
  SELECT 'founder'::text AS role
  FROM public.founders
  WHERE user_id = user_uuid
  
  UNION ALL
  
  SELECT 'cofounder'::text AS role  
  FROM public.cofounders
  WHERE user_id = user_uuid
  
  UNION ALL
  
  SELECT 'investor'::text AS role
  FROM public.investors
  WHERE user_id = user_uuid;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;