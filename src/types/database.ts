export type UserRole = 'student' | 'department_staff' | 'admin';

export type DepartmentType = 'library' | 'hostel' | 'sports' | 'accounts';

export type RequestStatus = 'pending' | 'partially_approved' | 'rejected' | 'approved' | 'completed';

export type ItemStatus = 'pending' | 'approved' | 'rejected';

export type NotificationType = 'approval' | 'rejection' | 'request' | 'certificate' | 'system';

export type CertificateStatus = 'valid' | 'revoked';

export interface Profile {
  id: string;
  user_id?: string;
  student_id?: string | null;
  full_name: string;
  email: string;
  phone?: string | null;
  course?: string | null;
  branch?: string | null;
  year?: string | null;
  role: UserRole;
  department?: DepartmentType | null;
  avatar_url?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface ClearanceItem {
  id: string;
  clearance_request_id: string;
  department: DepartmentType;
  status: ItemStatus;
  reviewed_by?: string | null;
  reviewer_name?: string | null;
  reviewed_at?: string | null;
  rejection_reason?: string | null;
  verification_id?: string | null;
  remarks?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface ClearanceRequest {
  id: string;
  student_id: string;
  status: RequestStatus;
  submitted_at: string;
  completed_at?: string | null;
  created_at: string;
  updated_at?: string;
  // Joined fields
  student?: Profile;
  items?: ClearanceItem[];
  certificate?: Certificate | null;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  related_request_id?: string | null;
  created_at: string;
}

export interface Certificate {
  id: string;
  certificate_id: string; // e.g. NDC-2026-87K3X1
  clearance_request_id: string;
  student_id: string;
  issued_at: string;
  verification_url: string;
  pdf_url?: string | null;
  status: CertificateStatus;
  created_at: string;
  // Joined fields
  student?: Profile;
  request?: ClearanceRequest;
}

export interface AuditLog {
  id: string;
  user_id?: string | null;
  user_name?: string | null;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  description: string;
  created_at: string;
}
