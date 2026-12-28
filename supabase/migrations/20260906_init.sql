-- Clearline: digital student clearance system
-- PostgreSQL Schema for Supabase with RLS & Triggers

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    student_id TEXT UNIQUE, -- e.g. "21A91A0501" (null for staff/admin)
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT,
    course TEXT DEFAULT 'B.Tech',
    branch TEXT DEFAULT 'Computer Science & Engineering',
    year TEXT DEFAULT '4th Year (Batch 2022-2026)',
    role TEXT NOT NULL CHECK (role IN ('student', 'department_staff', 'admin')),
    department TEXT CHECK (department IN ('library', 'hostel', 'sports', 'accounts') OR department IS NULL),
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. CLEARANCE REQUESTS TABLE
CREATE TABLE IF NOT EXISTS public.clearance_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'partially_approved', 'rejected', 'approved', 'completed')),
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for fast lookup of active requests
CREATE INDEX IF NOT EXISTS idx_clearance_requests_student ON public.clearance_requests(student_id);
CREATE INDEX IF NOT EXISTS idx_clearance_requests_status ON public.clearance_requests(status);
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_open_clearance_per_student ON public.clearance_requests(student_id)
WHERE status IN ('pending', 'partially_approved', 'completed');

-- 3. CLEARANCE ITEMS TABLE (Department Approvals)
CREATE TABLE IF NOT EXISTS public.clearance_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clearance_request_id UUID NOT NULL REFERENCES public.clearance_requests(id) ON DELETE CASCADE,
    department TEXT NOT NULL CHECK (department IN ('library', 'hostel', 'sports', 'accounts')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    reviewed_by TEXT, -- Profile ID or reviewer name
    reviewed_at TIMESTAMPTZ,
    rejection_reason TEXT,
    verification_id TEXT UNIQUE, -- e.g. LIB-2026-XXXXX
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_request_department UNIQUE (clearance_request_id, department)
);

CREATE INDEX IF NOT EXISTS idx_clearance_items_dept ON public.clearance_items(department);
CREATE INDEX IF NOT EXISTS idx_clearance_items_request ON public.clearance_items(clearance_request_id);

-- 4. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('approval', 'rejection', 'request', 'certificate', 'system')),
    read BOOLEAN NOT NULL DEFAULT FALSE,
    related_request_id UUID REFERENCES public.clearance_requests(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, read);

-- 5. CERTIFICATES TABLE
CREATE TABLE IF NOT EXISTS public.certificates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    certificate_id TEXT NOT NULL UNIQUE, -- e.g. NDC-2026-ABC123
    clearance_request_id UUID NOT NULL REFERENCES public.clearance_requests(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    verification_url TEXT NOT NULL,
    pdf_url TEXT,
    status TEXT NOT NULL DEFAULT 'valid' CHECK (status IN ('valid', 'revoked')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_certificates_cert_id ON public.certificates(certificate_id);
CREATE INDEX IF NOT EXISTS idx_certificates_student ON public.certificates(student_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_certificate_per_request ON public.certificates(clearance_request_id);

-- 6. AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    description TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.audit_logs(created_at DESC);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clearance_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clearance_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user profile
CREATE OR REPLACE FUNCTION public.get_my_profile()
RETURNS public.profiles AS $$
  SELECT * FROM public.profiles WHERE user_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public;

CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE user_id = auth.uid() LIMIT 1;
$$;
REVOKE ALL ON FUNCTION public.get_my_profile() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_my_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_my_profile(), public.get_my_role() TO authenticated;

CREATE OR REPLACE FUNCTION public.create_clearance_request()
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  profile_id UUID;
  request_id UUID;
BEGIN
  SELECT id INTO profile_id FROM public.profiles WHERE user_id = auth.uid() AND role = 'student';
  IF profile_id IS NULL THEN
    RAISE EXCEPTION 'A student profile is required to submit a clearance request';
  END IF;
  INSERT INTO public.clearance_requests (student_id) VALUES (profile_id) RETURNING id INTO request_id;
  INSERT INTO public.clearance_items (clearance_request_id, department)
  VALUES (request_id, 'library'), (request_id, 'hostel'), (request_id, 'sports'), (request_id, 'accounts');
  RETURN request_id;
END;
$$;
REVOKE ALL ON FUNCTION public.create_clearance_request() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_clearance_request() TO authenticated;

-- PROFILES POLICIES
-- Anyone authenticated can read basic profile info (needed for staff to view student details)
CREATE POLICY "Allow authenticated read profiles"
ON public.profiles FOR SELECT
TO authenticated
USING (user_id = auth.uid() OR public.get_my_role() IN ('department_staff', 'admin'));

REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (phone, avatar_url) ON public.profiles TO authenticated;

-- CLEARANCE REQUESTS POLICIES
-- Students can read their own clearance requests
CREATE POLICY "Students read own requests"
ON public.clearance_requests FOR SELECT
TO authenticated
USING (
  student_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
  OR (SELECT role FROM public.profiles WHERE user_id = auth.uid()) IN ('department_staff', 'admin')
);

-- Students can insert their own clearance request
CREATE POLICY "Students insert own requests"
ON public.clearance_requests FOR INSERT
TO authenticated
WITH CHECK (
  student_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid() AND role = 'student')
);

-- Update request status
CREATE POLICY "Staff and admin can update request status"
ON public.clearance_requests FOR UPDATE
TO authenticated
USING (
  (SELECT role FROM public.profiles WHERE user_id = auth.uid()) IN ('department_staff', 'admin')
)
WITH CHECK ((SELECT role FROM public.profiles WHERE user_id = auth.uid()) IN ('department_staff', 'admin'));

-- CLEARANCE ITEMS POLICIES
-- Read items: student sees their own, staff sees their department, admin sees all
CREATE POLICY "Read clearance items"
ON public.clearance_items FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.clearance_requests cr
    JOIN public.profiles p ON cr.student_id = p.id
    WHERE cr.id = clearance_items.clearance_request_id AND p.user_id = auth.uid()
  )
  OR (
    SELECT role FROM public.profiles WHERE user_id = auth.uid()
  ) = 'admin'
  OR (
    SELECT department FROM public.profiles WHERE user_id = auth.uid()
  ) = clearance_items.department
);

CREATE POLICY "Students create own pending clearance items"
ON public.clearance_items FOR INSERT
TO authenticated
WITH CHECK (
  status = 'pending'
  AND EXISTS (
    SELECT 1 FROM public.clearance_requests cr
    JOIN public.profiles p ON p.id = cr.student_id
    WHERE cr.id = clearance_request_id AND p.user_id = auth.uid() AND p.role = 'student'
  )
);

-- Update items: only department staff of that department or admin
CREATE POLICY "Update department clearance items"
ON public.clearance_items FOR UPDATE
TO authenticated
USING (
  (
    (SELECT role FROM public.profiles WHERE user_id = auth.uid()) = 'department_staff'
    AND (SELECT department FROM public.profiles WHERE user_id = auth.uid()) = clearance_items.department
  )
  OR (SELECT role FROM public.profiles WHERE user_id = auth.uid()) = 'admin'
);

-- NOTIFICATIONS POLICIES
CREATE POLICY "Users read own notifications"
ON public.notifications FOR SELECT
TO authenticated
USING (
  user_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
);

CREATE POLICY "Users update own notifications"
ON public.notifications FOR UPDATE
TO authenticated
USING (
  user_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
);

CREATE POLICY "Users and reviewers create notifications"
ON public.notifications FOR INSERT
TO authenticated
WITH CHECK (
  user_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
  OR (
    (SELECT role FROM public.profiles WHERE user_id = auth.uid()) IN ('department_staff', 'admin')
    AND related_request_id IN (SELECT id FROM public.clearance_requests)
  )
);

-- CERTIFICATES POLICIES
-- Anyone can read valid certificate by certificate_id for public verification!
CREATE POLICY "Public read certificates for verification"
ON public.certificates FOR SELECT
TO anon, authenticated
USING (true);

-- Insert certificate: admin or system
CREATE POLICY "Allow create certificates"
ON public.certificates FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.clearance_requests cr
    WHERE cr.id = clearance_request_id AND cr.student_id = student_id AND cr.status = 'completed'
  )
);

-- Expose only credential identity fields needed for a public certificate check.
CREATE OR REPLACE VIEW public.public_certificate_verification AS
SELECT
  c.id, c.certificate_id, c.clearance_request_id, c.student_id, c.issued_at,
  c.verification_url, c.pdf_url, c.status, c.created_at,
  jsonb_build_object(
    'id', p.id, 'full_name', p.full_name, 'student_id', p.student_id,
    'course', p.course, 'branch', p.branch, 'year', p.year
  ) AS student,
  jsonb_build_object(
    'id', cr.id, 'student_id', cr.student_id, 'status', cr.status,
    'submitted_at', cr.submitted_at, 'completed_at', cr.completed_at,
    'created_at', cr.created_at,
    'items', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', ci.id, 'clearance_request_id', ci.clearance_request_id,
        'department', ci.department, 'status', ci.status,
        'verification_id', ci.verification_id, 'reviewed_at', ci.reviewed_at,
        'created_at', ci.created_at
      ) ORDER BY ci.department)
      FROM public.clearance_items ci WHERE ci.clearance_request_id = cr.id
    ), '[]'::jsonb)
  ) AS request
FROM public.certificates c
JOIN public.profiles p ON p.id = c.student_id
JOIN public.clearance_requests cr ON cr.id = c.clearance_request_id;
REVOKE ALL ON public.public_certificate_verification FROM PUBLIC;
GRANT SELECT ON public.public_certificate_verification TO anon, authenticated;

-- AUDIT LOGS POLICIES
CREATE POLICY "Admin read audit logs"
ON public.audit_logs FOR SELECT
TO authenticated
USING (
  (SELECT role FROM public.profiles WHERE user_id = auth.uid()) = 'admin'
);

CREATE POLICY "Allow insert audit logs"
ON public.audit_logs FOR INSERT
TO authenticated
WITH CHECK (user_id = (public.get_my_profile()).id);

-- Create account profiles through a trusted administrative process after enabling Supabase Auth.
