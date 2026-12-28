import { isSupabaseConfigured, supabase } from './supabase';
import {
  Profile,
  ClearanceRequest,
  ClearanceItem,
  Certificate,
  Notification,
  AuditLog,
  DepartmentType,
  ItemStatus,
  RequestStatus,
} from '../types/database';
import {
  INITIAL_PROFILES,
  INITIAL_REQUESTS,
  INITIAL_CLEARANCE_ITEMS,
  INITIAL_CERTIFICATES,
  INITIAL_NOTIFICATIONS,
  INITIAL_AUDIT_LOGS,
} from './demoData';
import { generateDepartmentVerificationId, generateCertificateId } from '../utils/generateId';

// Local persistence is used only when the application is intentionally run without a backend.
const STORAGE_KEYS = {
  CURRENT_USER: 'clearline_current_user',
  PROFILES: 'clearline_profiles',
  REQUESTS: 'clearline_requests',
  ITEMS: 'clearline_clearance_items',
  CERTIFICATES: 'clearline_certificates',
  NOTIFICATIONS: 'clearline_notifications',
  AUDIT_LOGS: 'clearline_audit_logs',
};

// Safe local persistence helpers for the non-authenticated setup state.
function getStored<T>(key: string, defaultVal: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultVal;
  } catch {
    return defaultVal;
  }
}

function setStored<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore
  }
}

// Global broadcast for real-time reactivity
export function notifySubscribers(type: string = 'clearance_updated', payload?: unknown): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('clearance_update', { detail: { type, payload } }));
  }
}

// ----------------------------------------------------
// AUTH & PROFILES
// ----------------------------------------------------
export async function getCurrentProfile(): Promise<Profile | null> {
  if (isSupabaseConfigured) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();
    if (error || !data) return null;
    return data as Profile;
  }

  return null;
}

export async function loginWithEmailOrId(identifier: string, password?: string): Promise<{ profile: Profile | null; error?: string }> {
  if (!isSupabaseConfigured) return { profile: null, error: 'Authentication is unavailable. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect this app to its database.' };
  if (!password?.trim()) return { profile: null, error: 'Enter your password to continue.' };
  if (isSupabaseConfigured && password) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: identifier.trim().toLowerCase(),
        password,
      });
      if (error) return { profile: null, error: error.message };
      if (data.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', data.user.id)
          .single();
        return { profile: profile as Profile };
      }
    } catch (err: any) {
      return { profile: null, error: err.message || 'Login failed' };
    }
  }

  return { profile: null, error: 'Unable to authenticate. Check your credentials and try again.' };
}

export async function registerStudent(input: {
  email: string; password: string; fullName: string; studentId: string;
  phone: string; course: string; branch: string; year: string;
}): Promise<{ profile: Profile | null; error?: string }> {
  if (!isSupabaseConfigured) return { profile: null, error: 'Registration requires a configured Supabase project.' };
  const email = input.email.trim().toLowerCase();
  const fullName = input.fullName.trim();
  const studentId = input.studentId.trim().toUpperCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { profile: null, error: 'Enter a valid email address.' };
  if (input.password.length < 10) return { profile: null, error: 'Use a password with at least 10 characters.' };
  if (fullName.length < 2 || !/^[A-Z0-9-]{4,24}$/.test(studentId)) return { profile: null, error: 'Enter a valid name and student ID.' };
  if (!input.course.trim() || !input.branch.trim() || !input.year.trim()) return { profile: null, error: 'Complete all academic details.' };
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: input.password,
      options: { data: { full_name: fullName, student_id: studentId, phone: input.phone.trim(), course: input.course.trim(), branch: input.branch.trim(), year: input.year.trim() } },
    });
    if (error) return { profile: null, error: error.message };
    if (!data.session || !data.user) return { profile: null, error: 'Check your email to confirm the account, then sign in.' };
    const { data: profile, error: profileError } = await supabase.from('profiles').select('*').eq('user_id', data.user.id).single();
    if (profileError || !profile) {
      await supabase.auth.signOut();
      return { profile: null, error: 'Account created, but its student profile is not ready. Confirm the registration migration is installed or contact support.' };
    }
    return { profile: profile as Profile };
  } catch (error) {
    return { profile: null, error: error instanceof Error ? error.message : 'Registration could not be completed. Try again.' };
  }
}

export async function updateStudentProfile(profileId: string, input: Pick<Profile, 'full_name' | 'student_id' | 'phone' | 'course' | 'branch' | 'year'>): Promise<{ profile: Profile | null; error?: string }> {
  if (!isSupabaseConfigured) return { profile: null, error: 'Profile updates require a configured Supabase project.' };
  const full_name = input.full_name.trim();
  const student_id = input.student_id?.trim().toUpperCase();
  if (full_name.length < 2 || !student_id || !/^[A-Z0-9-]{4,24}$/.test(student_id)) return { profile: null, error: 'Enter a valid name and student ID.' };
  try {
    const { data, error } = await supabase.from('profiles').update({ full_name, student_id, phone: input.phone?.trim() || null, course: input.course?.trim(), branch: input.branch?.trim(), year: input.year?.trim() }).eq('id', profileId).select('*').single();
    if (error) return { profile: null, error: error.message };
    return { profile: data as Profile };
  } catch (error) {
    return { profile: null, error: error instanceof Error ? error.message : 'Profile could not be saved. Try again.' };
  }
}

export async function logoutUser(): Promise<void> {
  if (isSupabaseConfigured) {
    await supabase.auth.signOut();
  }
  setStored(STORAGE_KEYS.CURRENT_USER, null);
  notifySubscribers('auth_state_changed', null);
}

export async function getAllProfiles(): Promise<Profile[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('profiles').select('*').order('full_name');
    if (error) throw error;
    return (data || []) as Profile[];
  }
  return getStored<Profile[]>(STORAGE_KEYS.PROFILES, INITIAL_PROFILES);
}

// ----------------------------------------------------
// CLEARANCE REQUESTS & ITEMS
// ----------------------------------------------------

export async function getStudentActiveRequest(studentProfileId: string): Promise<ClearanceRequest | null> {
  if (isSupabaseConfigured) {
    const { data: request } = await supabase
      .from('clearance_requests')
      .select('*, student:profiles(*), items:clearance_items(*), certificate:certificates(*)')
      .eq('student_id', studentProfileId)
      .order('submitted_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!request) return null;
    return request as ClearanceRequest;
  }

  // Demo store
  const requests = getStored<ClearanceRequest[]>(STORAGE_KEYS.REQUESTS, INITIAL_REQUESTS);
  const items = getStored<ClearanceItem[]>(STORAGE_KEYS.ITEMS, INITIAL_CLEARANCE_ITEMS);
  const certificates = getStored<Certificate[]>(STORAGE_KEYS.CERTIFICATES, INITIAL_CERTIFICATES);
  const profiles = getStored<Profile[]>(STORAGE_KEYS.PROFILES, INITIAL_PROFILES);

  const studentReq = requests
    .filter((r) => r.student_id === studentProfileId)
    .sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime())[0];

  if (!studentReq) return null;

  const reqItems = items.filter((it) => it.clearance_request_id === studentReq.id);
  const cert = certificates.find((c) => c.clearance_request_id === studentReq.id) || null;
  const student = profiles.find((p) => p.id === studentReq.student_id);

  return {
    ...studentReq,
    student,
    items: reqItems,
    certificate: cert,
  };
}

export async function createClearanceRequest(studentProfileId: string): Promise<{ request: ClearanceRequest | null; error?: string }> {
  // Prevent duplicate in-flight requests. Completed and rejected requests are history.
  const existing = await getStudentActiveRequest(studentProfileId);
  if (existing && (existing.status === 'pending' || existing.status === 'partially_approved')) {
    return { request: null, error: 'You already have an active clearance request currently in progress.' };
  }

  const newRequestId = `req-${Date.now().toString(36)}`;
  const now = new Date().toISOString();

  const newRequest: ClearanceRequest = {
    id: newRequestId,
    student_id: studentProfileId,
    status: 'pending',
    submitted_at: now,
    created_at: now,
  };

  const departments: DepartmentType[] = ['library', 'hostel', 'sports', 'accounts'];
  const newItems: ClearanceItem[] = departments.map((dept, index) => ({
    id: `item-${Date.now().toString(36)}-${index}`,
    clearance_request_id: newRequestId,
    department: dept,
    status: 'pending',
    created_at: now,
  }));

  if (isSupabaseConfigured) {
    const { data: requestId, error: reqErr } = await supabase.rpc('create_clearance_request');
    if (reqErr) return { request: null, error: reqErr.message };
    const request = await getStudentActiveRequest(studentProfileId);
    if (!request || request.id !== requestId) return { request: null, error: 'The request was created but could not be loaded. Refresh to see its status.' };
    const { data: student } = await supabase.from('profiles').select('full_name, student_id').eq('id', studentProfileId).maybeSingle();
    notifySubscribers('clearance_submitted', request);
    return { request: { ...request, student: student as Profile | undefined } };
  } else {
    const requests = getStored<ClearanceRequest[]>(STORAGE_KEYS.REQUESTS, INITIAL_REQUESTS);
    const items = getStored<ClearanceItem[]>(STORAGE_KEYS.ITEMS, INITIAL_CLEARANCE_ITEMS);
    setStored(STORAGE_KEYS.REQUESTS, [newRequest, ...requests]);
    setStored(STORAGE_KEYS.ITEMS, [...items, ...newItems]);
  }

  // Audit log
  const profiles = await getAllProfiles();
  const student = profiles.find((p) => p.id === studentProfileId);
  await createAuditLog({
    user_id: studentProfileId,
    user_name: student?.full_name || 'Student',
    action: 'CLEARANCE_SUBMITTED',
    entity_type: 'clearance_request',
    entity_id: newRequestId,
    description: `${student?.full_name || 'Student'} (${student?.student_id || ''}) submitted a new No-Dues clearance request.`,
  });

  // Notify student
  await createNotification({
    user_id: studentProfileId,
    title: 'Clearance Request Submitted',
    message: 'Your No-Dues clearance request has been forwarded to Library, Hostel, Sports, and Accounts.',
    type: 'request',
    related_request_id: newRequestId,
  });

  notifySubscribers('clearance_submitted', newRequest);
  return { request: { ...newRequest, items: newItems, student } };
}

export async function getDepartmentRequests(department: DepartmentType): Promise<{
  request: ClearanceRequest;
  item: ClearanceItem;
  student: Profile;
}[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('clearance_items').select('*, request:clearance_requests(*, student:profiles(*))').eq('department', department);
    if (error) throw error;
    return (data || []).flatMap((row: any) => row.request?.student ? [{ request: row.request, item: row, student: row.request.student }] : []).sort((a, b) => (a.item.status === 'pending' ? -1 : 1) - (b.item.status === 'pending' ? -1 : 1));
  }
  const requests = getStored<ClearanceRequest[]>(STORAGE_KEYS.REQUESTS, INITIAL_REQUESTS);
  const items = getStored<ClearanceItem[]>(STORAGE_KEYS.ITEMS, INITIAL_CLEARANCE_ITEMS);
  const profiles = getStored<Profile[]>(STORAGE_KEYS.PROFILES, INITIAL_PROFILES);

  const deptItems = items.filter((it) => it.department === department);
  const result: { request: ClearanceRequest; item: ClearanceItem; student: Profile }[] = [];

  for (const item of deptItems) {
    const req = requests.find((r) => r.id === item.clearance_request_id);
    if (!req) continue;
    const student = profiles.find((p) => p.id === req.student_id);
    if (!student) continue;

    result.push({
      request: req,
      item,
      student,
    });
  }

  // Sort: pending first, then by submitted_at desc
  return result.sort((a, b) => {
    if (a.item.status === 'pending' && b.item.status !== 'pending') return -1;
    if (a.item.status !== 'pending' && b.item.status === 'pending') return 1;
    return new Date(b.request.submitted_at).getTime() - new Date(a.request.submitted_at).getTime();
  });
}

export async function getAllSystemRequests(): Promise<ClearanceRequest[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('clearance_requests').select('*, student:profiles(*), items:clearance_items(*), certificate:certificates(*)').order('submitted_at', { ascending: false });
    if (error) throw error;
    return (data || []) as ClearanceRequest[];
  }
  const requests = getStored<ClearanceRequest[]>(STORAGE_KEYS.REQUESTS, INITIAL_REQUESTS);
  const items = getStored<ClearanceItem[]>(STORAGE_KEYS.ITEMS, INITIAL_CLEARANCE_ITEMS);
  const certificates = getStored<Certificate[]>(STORAGE_KEYS.CERTIFICATES, INITIAL_CERTIFICATES);
  const profiles = getStored<Profile[]>(STORAGE_KEYS.PROFILES, INITIAL_PROFILES);

  return requests.map((req) => {
    const student = profiles.find((p) => p.id === req.student_id);
    const reqItems = items.filter((it) => it.clearance_request_id === req.id);
    const cert = certificates.find((c) => c.clearance_request_id === req.id);
    return {
      ...req,
      student,
      items: reqItems,
      certificate: cert,
    };
  });
}

export async function getRequestDetail(requestId: string): Promise<ClearanceRequest | null> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('clearance_requests').select('*, student:profiles(*), items:clearance_items(*), certificate:certificates(*)').eq('id', requestId).maybeSingle();
    if (error) throw error;
    return data as ClearanceRequest | null;
  }
  const requests = getStored<ClearanceRequest[]>(STORAGE_KEYS.REQUESTS, INITIAL_REQUESTS);
  const req = requests.find((r) => r.id === requestId);
  if (!req) return null;

  const items = getStored<ClearanceItem[]>(STORAGE_KEYS.ITEMS, INITIAL_CLEARANCE_ITEMS).filter(
    (i) => i.clearance_request_id === requestId
  );
  const certificates = getStored<Certificate[]>(STORAGE_KEYS.CERTIFICATES, INITIAL_CERTIFICATES);
  const cert = certificates.find((c) => c.clearance_request_id === requestId) || null;
  const profiles = getStored<Profile[]>(STORAGE_KEYS.PROFILES, INITIAL_PROFILES);
  const student = profiles.find((p) => p.id === req.student_id);

  return {
    ...req,
    student,
    items,
    certificate: cert,
  };
}

export async function updateDepartmentClearanceItem(params: {
  itemId: string;
  status: ItemStatus;
  reviewerProfile: Profile;
  remarks?: string;
  rejectionReason?: string;
}): Promise<{ item: ClearanceItem | null; error?: string }> {
  const { itemId, status, reviewerProfile, remarks, rejectionReason } = params;

  // Rule 4: Mandatory rejection reason
  if (status === 'rejected' && (!rejectionReason || !rejectionReason.trim())) {
    return { item: null, error: 'A specific reason is mandatory when rejecting clearance.' };
  }

  if (isSupabaseConfigured) {
    const { data: updated, error } = await supabase.rpc('review_clearance_item', {
      p_item_id: itemId,
      p_status: status,
      p_remarks: remarks?.trim() || null,
      p_rejection_reason: status === 'rejected' ? rejectionReason?.trim() || null : null,
    });
    if (error || !updated) return { item: null, error: error?.message || 'Review could not be saved.' };
    notifySubscribers('clearance_updated', { itemId, status });
    return { item: updated as ClearanceItem };
  }

  const items = getStored<ClearanceItem[]>(STORAGE_KEYS.ITEMS, INITIAL_CLEARANCE_ITEMS);
  const itemIndex = items.findIndex((i) => i.id === itemId);
  if (itemIndex === -1) {
    return { item: null, error: 'Clearance item not found.' };
  }

  const currentItem = items[itemIndex];

  // Rule 3: Department staff can only modify their own department
  if (reviewerProfile.role === 'department_staff' && reviewerProfile.department !== currentItem.department) {
    return { item: null, error: `Access denied: You can only review ${reviewerProfile.department} clearance requests.` };
  }

  const now = new Date().toISOString();
  let verificationId = currentItem.verification_id;

  // Generate verification ID on approval
  if (status === 'approved' && !verificationId) {
    verificationId = generateDepartmentVerificationId(currentItem.department);
  } else if (status === 'rejected') {
    verificationId = null;
  }

  const updatedItem: ClearanceItem = {
    ...currentItem,
    status,
    reviewed_by: reviewerProfile.id,
    reviewer_name: reviewerProfile.full_name,
    reviewed_at: now,
    verification_id: verificationId,
    remarks: remarks?.trim() || null,
    rejection_reason: status === 'rejected' ? rejectionReason?.trim() || null : null,
    updated_at: now,
  };

  items[itemIndex] = updatedItem;
  setStored(STORAGE_KEYS.ITEMS, items);

  // Recalculate clearance_request status
  const requests = getStored<ClearanceRequest[]>(STORAGE_KEYS.REQUESTS, INITIAL_REQUESTS);
  const reqIndex = requests.findIndex((r) => r.id === currentItem.clearance_request_id);

  if (reqIndex !== -1) {
    const parentReq = requests[reqIndex];
    const siblingItems = items.filter((it) => it.clearance_request_id === parentReq.id);

    const anyRejected = siblingItems.some((it) => it.status === 'rejected');
    const allApproved = siblingItems.length === 4 && siblingItems.every((it) => it.status === 'approved');
    const approvedCount = siblingItems.filter((it) => it.status === 'approved').length;

    let newReqStatus: RequestStatus = 'pending';
    let completedAt: string | null = null;

    if (allApproved) {
      newReqStatus = 'completed';
      completedAt = now;
    } else if (anyRejected) {
      newReqStatus = 'rejected';
    } else if (approvedCount > 0) {
      newReqStatus = 'partially_approved';
    }

    requests[reqIndex] = {
      ...parentReq,
      status: newReqStatus,
      completed_at: completedAt,
      updated_at: now,
    };
    setStored(STORAGE_KEYS.REQUESTS, requests);

    // If all 4 approved, automatically issue Certificate! (Rule 6, 7, 8)
    if (allApproved) {
      const certificates = getStored<Certificate[]>(STORAGE_KEYS.CERTIFICATES, INITIAL_CERTIFICATES);
      const existingCert = certificates.find((c) => c.clearance_request_id === parentReq.id);

      if (!existingCert) {
        const certId = generateCertificateId();
        const newCert: Certificate = {
          id: `cert-${Date.now().toString(36)}`,
          certificate_id: certId,
          clearance_request_id: parentReq.id,
          student_id: parentReq.student_id,
          issued_at: now,
          verification_url: `/verify/${certId}`,
          status: 'valid',
          created_at: now,
        };
        setStored(STORAGE_KEYS.CERTIFICATES, [...certificates, newCert]);

        // Audit log for certificate
        await createAuditLog({
          user_id: reviewerProfile.id,
          user_name: 'Automated Clearance System',
          action: 'CERTIFICATE_ISSUED',
          entity_type: 'certificate',
          entity_id: newCert.id,
          description: `All 4 departments approved. Issued Certificate ${certId} for student.`,
        });

        // Notify student about certificate
        await createNotification({
          user_id: parentReq.student_id,
          title: '🎓 No-Dues Certificate Ready!',
          message: `Congratulations! All four departments approved your clearance. Your certificate (${certId}) is ready for download.`,
          type: 'certificate',
          related_request_id: parentReq.id,
        });
      }
    } else {
      // Notify student about department decision
      const deptCapitalized = currentItem.department.charAt(0).toUpperCase() + currentItem.department.slice(1);
      if (status === 'approved') {
        await createNotification({
          user_id: parentReq.student_id,
          title: `${deptCapitalized} Clearance Approved`,
          message: `${reviewerProfile.full_name} approved ${deptCapitalized} clearance (Verification ID: ${verificationId}).`,
          type: 'approval',
          related_request_id: parentReq.id,
        });
      } else if (status === 'rejected') {
        await createNotification({
          user_id: parentReq.student_id,
          title: `${deptCapitalized} Clearance Rejected`,
          message: `${deptCapitalized} clearance rejected. Reason: ${rejectionReason}`,
          type: 'rejection',
          related_request_id: parentReq.id,
        });
      }
    }
  }

  // Audit log for department action
  const deptCapitalized = currentItem.department.charAt(0).toUpperCase() + currentItem.department.slice(1);
  await createAuditLog({
    user_id: reviewerProfile.id,
    user_name: reviewerProfile.full_name,
    action: status === 'approved' ? 'DEPARTMENT_APPROVED' : 'DEPARTMENT_REJECTED',
    entity_type: 'clearance_item',
    entity_id: updatedItem.id,
    description: `${reviewerProfile.full_name} (${deptCapitalized}) ${status} clearance for request ${currentItem.clearance_request_id}. ${
      status === 'rejected' ? `Reason: "${rejectionReason}"` : `ID: ${verificationId}`
    }`,
  });

  notifySubscribers('clearance_updated', { itemId, status });
  return { item: updatedItem };
}

// ----------------------------------------------------
// CERTIFICATES & VERIFICATION
// ----------------------------------------------------

export async function getCertificateByCertId(certId: string): Promise<Certificate | null> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.rpc('verify_certificate', { p_certificate_id: certId.trim() });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) return null;
    return {
      id: '',
      certificate_id: row.certificate_id,
      clearance_request_id: '',
      student_id: '',
      issued_at: row.issued_at,
      verification_url: '',
      status: row.status,
      created_at: row.issued_at,
      student: row.student,
      request: row.request,
    } as Certificate;
  }
  const certificates = getStored<Certificate[]>(STORAGE_KEYS.CERTIFICATES, INITIAL_CERTIFICATES);
  const cert = certificates.find((c) => c.certificate_id.toUpperCase() === certId.trim().toUpperCase());
  if (!cert) return null;

  const profiles = getStored<Profile[]>(STORAGE_KEYS.PROFILES, INITIAL_PROFILES);
  const student = profiles.find((p) => p.id === cert.student_id);

  const requests = getStored<ClearanceRequest[]>(STORAGE_KEYS.REQUESTS, INITIAL_REQUESTS);
  const req = requests.find((r) => r.id === cert.clearance_request_id);

  const items = getStored<ClearanceItem[]>(STORAGE_KEYS.ITEMS, INITIAL_CLEARANCE_ITEMS).filter(
    (i) => i.clearance_request_id === cert.clearance_request_id
  );

  return {
    ...cert,
    student,
    request: req ? { ...req, items } : undefined,
  };
}

export async function getAllCertificates(): Promise<Certificate[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('certificates').select('*, student:profiles(*), request:clearance_requests(*, items:clearance_items(*))').order('issued_at', { ascending: false });
    if (error) throw error;
    return (data || []) as Certificate[];
  }
  const certificates = getStored<Certificate[]>(STORAGE_KEYS.CERTIFICATES, INITIAL_CERTIFICATES);
  const profiles = getStored<Profile[]>(STORAGE_KEYS.PROFILES, INITIAL_PROFILES);
  const requests = getStored<ClearanceRequest[]>(STORAGE_KEYS.REQUESTS, INITIAL_REQUESTS);

  return certificates.map((cert) => ({
    ...cert,
    student: profiles.find((p) => p.id === cert.student_id),
    request: requests.find((r) => r.id === cert.clearance_request_id),
  }));
}

// ----------------------------------------------------
// NOTIFICATIONS
// ----------------------------------------------------

export async function getUserNotifications(userId: string): Promise<Notification[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []) as Notification[];
  }
  const notifications = getStored<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  return notifications
    .filter((n) => n.user_id === userId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function markNotificationAsRead(notifId: string): Promise<void> {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('notifications').update({ read: true }).eq('id', notifId);
    if (error) throw error;
    notifySubscribers('notification_updated', notifId);
    return;
  }
  const notifications = getStored<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  const updated = notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n));
  setStored(STORAGE_KEYS.NOTIFICATIONS, updated);
  notifySubscribers('notification_updated', notifId);
}

export async function markAllNotificationsAsRead(userId: string): Promise<void> {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('notifications').update({ read: true }).eq('user_id', userId).eq('read', false);
    if (error) throw error;
    notifySubscribers('notification_updated', userId);
    return;
  }
  const notifications = getStored<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  const updated = notifications.map((n) => (n.user_id === userId ? { ...n, read: true } : n));
  setStored(STORAGE_KEYS.NOTIFICATIONS, updated);
  notifySubscribers('notification_updated', userId);
}

export async function createNotification(data: Omit<Notification, 'id' | 'read' | 'created_at'>): Promise<Notification> {
  if (isSupabaseConfigured) {
    throw new Error('Notifications are generated by trusted clearance workflow operations.');
  }
  const notifications = getStored<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  const newNotif: Notification = {
    id: `notif-${Date.now().toString(36)}`,
    read: false,
    created_at: new Date().toISOString(),
    ...data,
  };
  setStored(STORAGE_KEYS.NOTIFICATIONS, [newNotif, ...notifications]);
  notifySubscribers('new_notification', newNotif);
  return newNotif;
}

// ----------------------------------------------------
// AUDIT LOGS
// ----------------------------------------------------

export async function getAuditLogs(): Promise<AuditLog[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(500);
    if (error) throw error;
    return (data || []) as AuditLog[];
  }
  const logs = getStored<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS);
  return logs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function createAuditLog(data: Omit<AuditLog, 'id' | 'created_at'>): Promise<AuditLog> {
  if (isSupabaseConfigured) {
    throw new Error('Audit entries are generated by trusted clearance workflow operations.');
  }
  const logs = getStored<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS);
  const newLog: AuditLog = {
    id: `audit-${Date.now().toString(36)}`,
    created_at: new Date().toISOString(),
    ...data,
  };
  setStored(STORAGE_KEYS.AUDIT_LOGS, [newLog, ...logs]);
  return newLog;
}

// Reset Demo Data helper for Judges
