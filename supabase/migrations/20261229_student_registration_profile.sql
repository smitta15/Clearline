-- Student self-registration creates a linked student profile from Auth metadata.
-- Role and staff department are never accepted from the client.
CREATE OR REPLACE FUNCTION public.create_student_profile_from_auth()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE m JSONB := coalesce(NEW.raw_user_meta_data, '{}'::jsonb);
BEGIN
  IF nullif(btrim(m->>'full_name'), '') IS NULL
     OR nullif(btrim(m->>'student_id'), '') IS NULL
     OR nullif(btrim(m->>'course'), '') IS NULL
     OR nullif(btrim(m->>'branch'), '') IS NULL
     OR nullif(btrim(m->>'year'), '') IS NULL THEN
    RAISE EXCEPTION 'Student registration details are incomplete';
  END IF;
  INSERT INTO public.profiles(user_id, full_name, email, student_id, phone, course, branch, year, role, department)
  VALUES (NEW.id, btrim(m->>'full_name'), lower(NEW.email), upper(btrim(m->>'student_id')),
    nullif(btrim(m->>'phone'), ''), btrim(m->>'course'), btrim(m->>'branch'), btrim(m->>'year'), 'student', NULL);
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.create_student_profile_from_auth() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS create_student_profile_after_auth_signup ON auth.users;
CREATE TRIGGER create_student_profile_after_auth_signup
AFTER INSERT ON auth.users FOR EACH ROW
EXECUTE FUNCTION public.create_student_profile_from_auth();

-- Students may edit their own student-facing details; identity remains tied to
-- auth.uid() and role/department cannot be changed through this grant.
DROP POLICY IF EXISTS "Profile self service fields" ON public.profiles;
DROP POLICY IF EXISTS "Student self service fields" ON public.profiles;
CREATE POLICY "Student self service fields" ON public.profiles FOR UPDATE TO authenticated
USING (user_id = auth.uid() AND role = 'student')
WITH CHECK (user_id = auth.uid() AND role = 'student');
REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE(full_name, student_id, phone, course, branch, year) ON public.profiles TO authenticated;
