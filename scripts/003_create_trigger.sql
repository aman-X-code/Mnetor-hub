-- Trigger to auto-create user profile on signup

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', 'New User'),
    COALESCE(NEW.raw_user_meta_data ->> 'role', 'sales')
  )
  ON CONFLICT (id) DO NOTHING;

  -- If user is a mentor, create mentor profile
  IF COALESCE(NEW.raw_user_meta_data ->> 'role', 'sales') = 'mentor' THEN
    INSERT INTO public.mentors (user_id, specialization)
    VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data ->> 'specialization', 'General'))
    ON CONFLICT DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
