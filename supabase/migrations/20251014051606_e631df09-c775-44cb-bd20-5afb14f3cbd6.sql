-- Add SET search_path to all existing functions to prevent schema injection attacks
-- This addresses security vulnerability: Database Functions Missing search_path Configuration

-- Fix get_roles_for_email function
CREATE OR REPLACE FUNCTION public.get_roles_for_email(email_address text)
RETURNS TABLE(role text, user_id uuid)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $function$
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
$function$;

-- Fix get_user_role function
CREATE OR REPLACE FUNCTION public.get_user_role(user_uuid uuid)
RETURNS text
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $function$
BEGIN
  IF EXISTS (SELECT 1 FROM public.founders WHERE user_id = user_uuid) THEN
    RETURN 'founder';
  END IF;
  
  IF EXISTS (SELECT 1 FROM public.cofounders WHERE user_id = user_uuid) THEN
    RETURN 'cofounder';
  END IF;
  
  IF EXISTS (SELECT 1 FROM public.investors WHERE user_id = user_uuid) THEN
    RETURN 'investor';
  END IF;
  
  RETURN NULL;
END;
$function$;

-- Fix get_user_roles function
CREATE OR REPLACE FUNCTION public.get_user_roles(user_uuid uuid)
RETURNS TABLE(role text)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $function$
BEGIN
  RETURN QUERY
  SELECT ur.role
  FROM public.user_roles ur
  WHERE ur.user_id = user_uuid;
END;
$function$;

-- Fix get_user_roles_from_tables function
CREATE OR REPLACE FUNCTION public.get_user_roles_from_tables(user_uuid uuid)
RETURNS TABLE(role text)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $function$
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
$function$;

-- Fix sync_role_to_user_roles trigger function
CREATE OR REPLACE FUNCTION public.sync_role_to_user_roles()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
BEGIN
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.user_id, TG_ARGV[0])
  ON CONFLICT (user_id, role) DO NOTHING;
  
  RETURN NEW;
END;
$function$;

-- Fix create_connection_notification function
CREATE OR REPLACE FUNCTION public.create_connection_notification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
DECLARE
  requester_name TEXT;
BEGIN
  SELECT COALESCE(full_name, email) INTO requester_name
  FROM public.profiles
  WHERE id = NEW.requester_id;
  
  IF requester_name IS NULL THEN
    SELECT COALESCE(
      raw_user_meta_data->>'full_name',
      raw_user_meta_data->>'name',
      email
    ) INTO requester_name
    FROM auth.users
    WHERE id = NEW.requester_id;
  END IF;
  
  INSERT INTO public.notifications (user_id, type, title, message, related_user_id)
  VALUES (
    NEW.recipient_id,
    'connection_request',
    'New Connection Request',
    requester_name || ' wants to connect with you!',
    NEW.requester_id
  );
  
  RETURN NEW;
END;
$function$;

-- Fix create_comment_notification function
CREATE OR REPLACE FUNCTION public.create_comment_notification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
DECLARE
  confession_owner_id UUID;
  commenter_name TEXT;
BEGIN
  SELECT user_id INTO confession_owner_id
  FROM public.venture_confessions
  WHERE id = NEW.confession_id;
  
  SELECT COALESCE(full_name, email, 'Someone') INTO commenter_name
  FROM public.profiles
  WHERE id = NEW.user_id;
  
  IF confession_owner_id = NEW.user_id THEN
    RETURN NEW;
  END IF;
  
  INSERT INTO public.notifications (user_id, type, title, message, related_user_id)
  VALUES (
    confession_owner_id,
    'comment',
    '✨ New Comment',
    commenter_name || ' commented on your message!',
    NEW.user_id
  );
  
  RETURN NEW;
END;
$function$;