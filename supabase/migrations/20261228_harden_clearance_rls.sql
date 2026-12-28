-- Harden Clearline authorization and move clearance transitions into atomic RPCs.
-- Apply after 20260906_init.sql. No service-role credential is needed by the app.

-- Allow a student to have only one in-flight request. Completed and rejected
-- history remains intact while a later request can be started.
DROP INDEX IF EXISTS public.idx_one_open_clearance_per_student;
CREATE UNIQUE INDEX idx_one_open_clearance_per_student
  ON public.clearance_requests(student_id)
  WHERE status IN ('pending', 'partially_approved');

-- Auth identities must map to at most one application profile.
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_user_id_unique
  ON public.profiles(user_id) WHERE user_id IS NOT NULL;

-- SECURITY DEFINER lookup helpers avoid policies querying tables that have
-- their own RLS policies. The fixed search_path and qualified names keep object
-- resolution predictable; execution is limited to authenticated sessions.
CREATE OR REPLACE FUNCTION public.is_profile_visible_to_current_user(p_profile_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles target
    WHERE target.id = p_profile_id
      AND (
        target.user_id = auth.uid()
        OR EXISTS (SELECT 1 FROM public.profiles actor
          WHERE actor.user_id = auth.uid() AND actor.role = 'admin')
        OR (target.role = 'student' AND EXISTS (
          SELECT 1 FROM public.profiles actor
          JOIN public.clearance_items ci ON ci.department = actor.department
          JOIN public.clearance_requests cr ON cr.id = ci.clearance_request_id
          WHERE actor.user_id = auth.uid() AND actor.role = 'department_staff'
            AND cr.student_id = target.id
        ))
      )
  );
$$;

CREATE OR REPLACE FUNCTION public.can_read_clearance_request(p_request_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.clearance_requests cr
    JOIN public.profiles actor ON actor.user_id = auth.uid()
    WHERE cr.id = p_request_id AND (
      (actor.role = 'student' AND cr.student_id = actor.id)
      OR actor.role = 'admin'
      OR (actor.role = 'department_staff' AND EXISTS (
        SELECT 1 FROM public.clearance_items ci
        WHERE ci.clearance_request_id = cr.id AND ci.department = actor.department
      ))
    )
  );
$$;

REVOKE ALL ON FUNCTION public.is_profile_visible_to_current_user(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.can_read_clearance_request(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_profile_visible_to_current_user(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_read_clearance_request(UUID) TO authenticated;

-- Remove the initial policies whose checks permitted cross-user or broad writes.
DROP POLICY IF EXISTS "Allow authenticated read profiles" ON public.profiles;
DROP POLICY IF EXISTS "Students read own requests" ON public.clearance_requests;
DROP POLICY IF EXISTS "Students insert own requests" ON public.clearance_requests;
DROP POLICY IF EXISTS "Staff and admin can update request status" ON public.clearance_requests;
DROP POLICY IF EXISTS "Read clearance items" ON public.clearance_items;
DROP POLICY IF EXISTS "Students create own pending clearance items" ON public.clearance_items;
DROP POLICY IF EXISTS "Update department clearance items" ON public.clearance_items;
DROP POLICY IF EXISTS "Users read own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users update own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users and reviewers create notifications" ON public.notifications;
DROP POLICY IF EXISTS "Public read certificates for verification" ON public.certificates;
DROP POLICY IF EXISTS "Allow create certificates" ON public.certificates;
DROP POLICY IF EXISTS "Admin read audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Allow insert audit logs" ON public.audit_logs;

-- Remove any additional permissive policies left from earlier manual review.
DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT schemaname, tablename, policyname FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('profiles', 'clearance_requests', 'clearance_items', 'notifications', 'certificates', 'audit_logs')
  LOOP
    EXECUTE format('DROP POLICY %I ON %I.%I', r.policyname, r.schemaname, r.tablename);
  END LOOP;
END;
$$;

CREATE POLICY "Profile visibility by role" ON public.profiles FOR SELECT TO authenticated
USING (public.is_profile_visible_to_current_user(id));
CREATE POLICY "Profile self service fields" ON public.profiles FOR UPDATE TO authenticated
USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
REVOKE ALL ON public.profiles FROM anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE(phone, avatar_url) ON public.profiles TO authenticated;

CREATE POLICY "Request visibility by owner or staff" ON public.clearance_requests FOR SELECT TO authenticated
USING (public.can_read_clearance_request(id));
-- Request creation is performed only by create_clearance_request().
REVOKE INSERT, UPDATE, DELETE ON public.clearance_requests FROM anon, authenticated;
GRANT SELECT ON public.clearance_requests TO authenticated;

CREATE POLICY "Item visibility by owner or assigned reviewer" ON public.clearance_items FOR SELECT TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.clearance_requests cr JOIN public.profiles p ON p.id = cr.student_id
    WHERE cr.id = clearance_request_id AND p.user_id = auth.uid())
  OR public.get_my_role() = 'admin'
  OR (public.get_my_role() = 'department_staff'
      AND department = (SELECT p.department FROM public.profiles p WHERE p.user_id = auth.uid()))
);
REVOKE INSERT, UPDATE, DELETE ON public.clearance_items FROM anon, authenticated;
GRANT SELECT ON public.clearance_items TO authenticated;

CREATE POLICY "Notification owner read" ON public.notifications FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = user_id AND p.user_id = auth.uid()));
CREATE POLICY "Notification owner mark read" ON public.notifications FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = user_id AND p.user_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = user_id AND p.user_id = auth.uid()));
REVOKE INSERT, UPDATE, DELETE ON public.notifications FROM anon, authenticated;
GRANT SELECT ON public.notifications TO authenticated;
GRANT UPDATE(read) ON public.notifications TO authenticated;

CREATE POLICY "Certificate owner or admin read" ON public.certificates FOR SELECT TO authenticated
USING (
  public.get_my_role() = 'admin'
  OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = student_id AND p.user_id = auth.uid())
);
REVOKE INSERT, UPDATE, DELETE, SELECT ON public.certificates FROM anon, authenticated;
GRANT SELECT ON public.certificates TO authenticated;

CREATE POLICY "Admin read audit logs" ON public.audit_logs FOR SELECT TO authenticated
USING (public.get_my_role() = 'admin');
REVOKE INSERT, UPDATE, DELETE ON public.audit_logs FROM anon, authenticated;
GRANT SELECT ON public.audit_logs TO authenticated;

-- Do not grant access to the legacy all-rows view. Anonymous verification uses
-- the certificate-ID RPC below and receives only status, holder name, issue
-- date, and department decisions. Authenticated owners/admins keep table access
-- through the certificate RLS policy above.
REVOKE ALL ON public.public_certificate_verification FROM PUBLIC;
REVOKE ALL ON public.public_certificate_verification FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.verify_certificate(p_certificate_id TEXT)
RETURNS TABLE (
  certificate_id TEXT,
  issued_at TIMESTAMPTZ,
  status TEXT,
  student JSONB,
  request JSONB
)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
  SELECT c.certificate_id, c.issued_at, c.status,
    jsonb_build_object('full_name', p.full_name) AS student,
    jsonb_build_object('items', coalesce((
      SELECT jsonb_agg(jsonb_build_object('department', ci.department, 'status', ci.status)
        ORDER BY ci.department)
      FROM public.clearance_items ci
      WHERE ci.clearance_request_id = c.clearance_request_id
    ), '[]'::jsonb)) AS request
  FROM public.certificates c
  JOIN public.profiles p ON p.id = c.student_id
  WHERE c.certificate_id = upper(btrim(p_certificate_id))
    AND c.status IN ('valid', 'revoked')
  LIMIT 1;
$$;
REVOKE ALL ON FUNCTION public.verify_certificate(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_certificate(TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.create_clearance_request()
RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_student_id UUID;
  v_request_id UUID;
  v_name TEXT;
  v_roll TEXT;
BEGIN
  SELECT id, full_name, student_id INTO v_student_id, v_name, v_roll
  FROM public.profiles WHERE user_id = auth.uid() AND role = 'student';
  IF v_student_id IS NULL THEN RAISE EXCEPTION 'A student profile is required'; END IF;

  INSERT INTO public.clearance_requests(student_id) VALUES (v_student_id) RETURNING id INTO v_request_id;
  INSERT INTO public.clearance_items(clearance_request_id, department)
  VALUES (v_request_id, 'library'), (v_request_id, 'hostel'), (v_request_id, 'sports'), (v_request_id, 'accounts');
  INSERT INTO public.notifications(user_id, title, message, type, related_request_id)
  VALUES (v_student_id, 'Clearance request submitted',
    'Your request has been sent to all participating departments.', 'request', v_request_id);
  INSERT INTO public.audit_logs(user_id, action, entity_type, entity_id, description)
  VALUES (v_student_id, 'CLEARANCE_SUBMITTED', 'clearance_request', v_request_id::TEXT,
    coalesce(v_name, 'Student') || ' (' || coalesce(v_roll, '') || ') submitted a clearance request.');
  RETURN v_request_id;
END;
$$;
REVOKE ALL ON FUNCTION public.create_clearance_request() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_clearance_request() TO authenticated;

-- Serialize reviews per request, validate role and department from the trusted
-- profile row, and commit the item, aggregate status, notifications, audit row,
-- and final certificate as one transaction. Parallel department approvals are safe.
CREATE OR REPLACE FUNCTION public.review_clearance_item(
  p_item_id UUID, p_status TEXT, p_remarks TEXT DEFAULT NULL, p_rejection_reason TEXT DEFAULT NULL
) RETURNS public.clearance_items
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_actor public.profiles%ROWTYPE;
  v_item public.clearance_items%ROWTYPE;
  v_request public.clearance_requests%ROWTYPE;
  v_complete BOOLEAN;
  v_rejected BOOLEAN;
  v_approved INTEGER;
  v_next_status TEXT;
  v_cert_id TEXT;
  v_chars TEXT := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  v_i INTEGER;
BEGIN
  SELECT * INTO v_actor FROM public.profiles WHERE user_id = auth.uid();
  IF v_actor.id IS NULL OR v_actor.role NOT IN ('department_staff', 'admin') THEN
    RAISE EXCEPTION 'Only department staff or administrators may review clearance';
  END IF;
  IF p_status NOT IN ('approved', 'rejected') THEN RAISE EXCEPTION 'Invalid review status'; END IF;
  IF p_status = 'rejected' AND nullif(btrim(p_rejection_reason), '') IS NULL THEN
    RAISE EXCEPTION 'A rejection reason is required';
  END IF;

  SELECT * INTO v_item FROM public.clearance_items WHERE id = p_item_id;
  IF v_item.id IS NULL THEN RAISE EXCEPTION 'Clearance item not found'; END IF;
  IF v_actor.role = 'department_staff' AND v_actor.department IS DISTINCT FROM v_item.department THEN
    RAISE EXCEPTION 'You may review only your assigned department';
  END IF;
  SELECT * INTO v_request FROM public.clearance_requests WHERE id = v_item.clearance_request_id FOR UPDATE;
  SELECT * INTO v_item FROM public.clearance_items WHERE id = p_item_id FOR UPDATE;
  IF v_item.status <> 'pending' THEN RAISE EXCEPTION 'This request has already been reviewed'; END IF;

  UPDATE public.clearance_items SET
    status = p_status,
    reviewed_by = v_actor.id::TEXT,
    reviewed_at = now(),
    verification_id = CASE WHEN p_status = 'approved' THEN
      CASE v_item.department WHEN 'library' THEN 'LIB' WHEN 'hostel' THEN 'HST'
        WHEN 'sports' THEN 'SPT' ELSE 'ACC' END || '-' || extract(year FROM now())::TEXT || '-' ||
      upper(substr(replace(gen_random_uuid()::TEXT, '-', ''), 1, 5)) ELSE NULL END,
    remarks = nullif(btrim(p_remarks), ''),
    rejection_reason = CASE WHEN p_status = 'rejected' THEN btrim(p_rejection_reason) ELSE NULL END,
    updated_at = now()
  WHERE id = p_item_id RETURNING * INTO v_item;

  SELECT count(*) = 4 AND bool_and(status = 'approved'),
    bool_or(status = 'rejected'), count(*) FILTER (WHERE status = 'approved')
  INTO v_complete, v_rejected, v_approved
  FROM public.clearance_items WHERE clearance_request_id = v_request.id;
  v_next_status := CASE WHEN v_complete THEN 'completed' WHEN v_rejected THEN 'rejected'
    WHEN v_approved > 0 THEN 'partially_approved' ELSE 'pending' END;
  UPDATE public.clearance_requests SET status = v_next_status,
    completed_at = CASE WHEN v_complete THEN now() ELSE NULL END, updated_at = now()
  WHERE id = v_request.id;

  IF v_complete THEN
    v_cert_id := 'NDC-' || extract(year FROM now())::TEXT || '-';
    FOR v_i IN 1..6 LOOP
      v_cert_id := v_cert_id || substr(v_chars, floor(random() * length(v_chars))::INTEGER + 1, 1);
    END LOOP;
    INSERT INTO public.certificates(certificate_id, clearance_request_id, student_id, verification_url)
    VALUES (v_cert_id, v_request.id, v_request.student_id, '/verify/' || v_cert_id)
    ON CONFLICT (clearance_request_id) DO NOTHING;
    INSERT INTO public.notifications(user_id, title, message, type, related_request_id)
    VALUES (v_request.student_id, 'Clearance certificate issued',
      'All departments approved your request. Your certificate is ready.', 'certificate', v_request.id);
    INSERT INTO public.audit_logs(user_id, action, entity_type, entity_id, description)
    VALUES (v_actor.id, 'CERTIFICATE_ISSUED', 'clearance_request', v_request.id::TEXT,
      'All departments approved the request. Certificate ' || v_cert_id || ' was issued.');
  ELSE
    INSERT INTO public.notifications(user_id, title, message, type, related_request_id)
    VALUES (v_request.student_id,
      initcap(v_item.department) || ' review ' || p_status,
      CASE WHEN p_status = 'rejected' THEN btrim(p_rejection_reason)
        ELSE 'Your clearance was approved. Verification ID: ' || coalesce(v_item.verification_id, '') END,
      CASE WHEN p_status = 'approved' THEN 'approval' ELSE 'rejection' END, v_request.id);
  END IF;
  INSERT INTO public.audit_logs(user_id, action, entity_type, entity_id, description)
  VALUES (v_actor.id, CASE WHEN p_status = 'approved' THEN 'DEPARTMENT_APPROVED' ELSE 'DEPARTMENT_REJECTED' END,
    'clearance_item', v_item.id::TEXT,
    v_actor.full_name || ' (' || v_item.department || ') ' || p_status || ' clearance for request ' ||
      v_request.id::TEXT || CASE WHEN p_status = 'rejected' THEN '. Reason: ' || btrim(p_rejection_reason)
        ELSE '. Verification ID: ' || coalesce(v_item.verification_id, '') END);
  RETURN v_item;
END;
$$;
REVOKE ALL ON FUNCTION public.review_clearance_item(UUID, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.review_clearance_item(UUID, TEXT, TEXT, TEXT) TO authenticated;
