-- Fix Function Search Path Security Issues
-- Update all existing functions to have secure search_path

-- 1. Update sync_onboarding_to_profiles function
CREATE OR REPLACE FUNCTION public.sync_onboarding_to_profiles()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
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
$function$;

-- 2. Update update_updated_at_column function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path = ''
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

-- 3. Update get_user_role function
CREATE OR REPLACE FUNCTION public.get_user_role(user_uuid uuid)
 RETURNS text
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path = ''
AS $function$
BEGIN
  -- Check if user exists in founders table
  IF EXISTS (SELECT 1 FROM public.founders WHERE user_id = user_uuid) THEN
    RETURN 'founder';
  END IF;
  
  -- Check if user exists in cofounders table
  IF EXISTS (SELECT 1 FROM public.cofounders WHERE user_id = user_uuid) THEN
    RETURN 'cofounder';
  END IF;
  
  -- Check if user exists in investors table
  IF EXISTS (SELECT 1 FROM public.investors WHERE user_id = user_uuid) THEN
    RETURN 'investor';
  END IF;
  
  -- Return null if user doesn't exist in any role table
  RETURN NULL;
END;
$function$;

-- 4. Update get_user_roles function
CREATE OR REPLACE FUNCTION public.get_user_roles(user_uuid uuid)
 RETURNS TABLE(role text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path = ''
AS $function$
BEGIN
  RETURN QUERY
  SELECT ur.role
  FROM public.user_roles ur
  WHERE ur.user_id = user_uuid;
END;
$function$;

-- 5. Update sync_role_to_user_roles function
CREATE OR REPLACE FUNCTION public.sync_role_to_user_roles()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
BEGIN
  -- Insert the role into user_roles table
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.user_id, TG_ARGV[0])
  ON CONFLICT (user_id, role) DO NOTHING;
  
  RETURN NEW;
END;
$function$;

-- 6. Update create_connection_notification function
CREATE OR REPLACE FUNCTION public.create_connection_notification()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
DECLARE
  requester_name TEXT;
BEGIN
  -- Get the requester's name from profiles table
  SELECT COALESCE(full_name, email) INTO requester_name
  FROM public.profiles
  WHERE id = NEW.requester_id;
  
  -- If not found in profiles, get from auth metadata
  IF requester_name IS NULL THEN
    SELECT COALESCE(
      raw_user_meta_data->>'full_name',
      raw_user_meta_data->>'name',
      email
    ) INTO requester_name
    FROM auth.users
    WHERE id = NEW.requester_id;
  END IF;
  
  -- Create notification for the recipient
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

-- 7. Update get_comment_thread function
CREATE OR REPLACE FUNCTION public.get_comment_thread(confession_uuid uuid)
 RETURNS TABLE(id uuid, user_id uuid, confession_id uuid, parent_comment_id uuid, message text, created_at timestamp with time zone, updated_at timestamp with time zone, user_name text, user_avatar text, reply_count bigint)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path = ''
AS $function$
BEGIN
  RETURN QUERY
  WITH RECURSIVE comment_tree AS (
    -- Base case: top-level comments
    SELECT 
      c.id,
      c.user_id,
      c.confession_id,
      c.parent_comment_id,
      c.message,
      c.created_at,
      c.updated_at,
      COALESCE(p.full_name, 'Anonymous') as user_name,
      p.avatar_url as user_avatar,
      0::bigint as reply_count
    FROM public.confession_comments c
    LEFT JOIN public.profiles p ON c.user_id = p.id
    WHERE c.confession_id = confession_uuid 
    AND c.parent_comment_id IS NULL
    
    UNION ALL
    
    -- Recursive case: replies
    SELECT 
      c.id,
      c.user_id,
      c.confession_id,
      c.parent_comment_id,
      c.message,
      c.created_at,
      c.updated_at,
      COALESCE(p.full_name, 'Anonymous') as user_name,
      p.avatar_url as user_avatar,
      0::bigint as reply_count
    FROM public.confession_comments c
    LEFT JOIN public.profiles p ON c.user_id = p.id
    INNER JOIN comment_tree ct ON c.parent_comment_id = ct.id
  )
  SELECT 
    ct.*,
    (SELECT COUNT(*) FROM public.confession_comments WHERE parent_comment_id = ct.id) as reply_count
  FROM comment_tree ct
  ORDER BY ct.created_at ASC;
END;
$function$;

-- 8. Update create_comment_notification function
CREATE OR REPLACE FUNCTION public.create_comment_notification()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
DECLARE
  confession_owner_id UUID;
  commenter_name TEXT;
BEGIN
  -- Get the confession owner
  SELECT user_id INTO confession_owner_id
  FROM public.venture_confessions
  WHERE id = NEW.confession_id;
  
  -- Get the commenter's name
  SELECT COALESCE(full_name, email, 'Someone') INTO commenter_name
  FROM public.profiles
  WHERE id = NEW.user_id;
  
  -- Don't create notification if user is commenting on their own confession
  IF confession_owner_id = NEW.user_id THEN
    RETURN NEW;
  END IF;
  
  -- Create notification for confession owner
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

-- 9. Update get_threaded_comments function
CREATE OR REPLACE FUNCTION public.get_threaded_comments(confession_uuid uuid)
 RETURNS TABLE(id uuid, user_id uuid, confession_id uuid, parent_comment_id uuid, message text, created_at timestamp with time zone, updated_at timestamp with time zone, user_name text, user_avatar text, reply_count bigint)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path = ''
AS $function$
BEGIN
  RETURN QUERY
  WITH RECURSIVE comment_tree AS (
    -- Base case: top-level comments
    SELECT 
      c.id,
      c.user_id,
      c.confession_id,
      c.parent_comment_id,
      c.message,
      c.created_at,
      c.updated_at,
      COALESCE(p.full_name, 'Anonymous') as user_name,
      p.avatar_url as user_avatar,
      0::bigint as reply_count
    FROM public.confession_comments c
    LEFT JOIN public.profiles p ON c.user_id = p.id
    WHERE c.confession_id = confession_uuid 
    AND c.parent_comment_id IS NULL
    
    UNION ALL
    
    -- Recursive case: replies
    SELECT 
      c.id,
      c.user_id,
      c.confession_id,
      c.parent_comment_id,
      c.message,
      c.created_at,
      c.updated_at,
      COALESCE(p.full_name, 'Anonymous') as user_name,
      p.avatar_url as user_avatar,
      0::bigint as reply_count
    FROM public.confession_comments c
    LEFT JOIN public.profiles p ON c.user_id = p.id
    INNER JOIN comment_tree ct ON c.parent_comment_id = ct.id
  )
  SELECT 
    ct.*,
    (SELECT COUNT(*) FROM public.confession_comments WHERE parent_comment_id = ct.id) as reply_count
  FROM comment_tree ct
  ORDER BY ct.created_at ASC;
END;
$function$;

-- 10. Update handle_new_user function
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$function$;