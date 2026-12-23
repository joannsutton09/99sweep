-- 99sweepstakes.com - Auto-create profile row on auth.users signup
-- Ensures both email/password and OAuth signups get a public.profiles record.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name TEXT;
  v_dob DATE;
BEGIN
  v_full_name := COALESCE(
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'name',
    split_part(COALESCE(NEW.email, 'player@99sweepstakes.com'), '@', 1)
  );

  BEGIN
    v_dob := (NEW.raw_user_meta_data ->> 'date_of_birth')::DATE;
  EXCEPTION WHEN OTHERS THEN
    v_dob := DATE '2000-01-01';
  END;

  IF v_dob IS NULL THEN
    v_dob := DATE '2000-01-01';
  END IF;

  INSERT INTO public.profiles (id, full_name, date_of_birth, age_verified_at)
  VALUES (
    NEW.id,
    v_full_name,
    v_dob,
    CASE WHEN NEW.raw_user_meta_data ->> 'date_of_birth' IS NOT NULL THEN NOW() ELSE NULL END
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
