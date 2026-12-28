import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  getAllProfiles,
  getAllSystemRequests,
  getAllCertificates,
  getAuditLogs,
} from '../lib/api';
import { Profile, ClearanceRequest, Certificate, AuditLog } from '../types/database';
import { StatusBadge } from '../components/ui/StatusBadge';
import { formatDate, formatDateTime, formatRelativeTime } from '../utils/formatDate';
import {
  Shield,
  Users,
  FileCheck,
  Award,
  CheckCircle2,
  Clock,
  XCircle,
  Activity,
  Search,
  BookOpen,
  Home,
  Trophy,
  Wallet,
  ExternalLink,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();

  // Determine active tab from URL or state
  const getInitialTab = () => {
    if (location.pathname.includes('/admin/students')) return 'students';
    if (location.pathname.includes('/admin/requests')) return 'requests';
    if (location.pathname.includes('/admin/certificates')) return 'certificates';
    if (location.pathname.includes('/admin/audit-logs')) return 'audit';
    return 'overview';
  };

  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'requests' | 'certificates' | 'audit'>(
    getInitialTab()
  );

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [requests, setRequests] = useState<ClearanceRequest[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const p = await getAllProfiles();
      const r = await getAllSystemRequests();
      const c = await getAllCertificates();
      const a = await getAuditLogs();
      setProfiles(p);
      setRequests(r);
      setCertificates(c);
      setAuditLogs(a);
    } catch (err) {
      console.error('Failed to load admin metrics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    const handleUpdate = () => {
      loadData();
    };
    window.addEventListener('clearance_update', handleUpdate);
    return () => window.removeEventListener('clearance_update', handleUpdate);
  }, []);

  // Update tab if location changes
  useEffect(() => {
    setActiveTab(getInitialTab());
  }, [location.pathname]);

  const students = profiles.filter((p) => p.role === 'student');
  const completedCount = requests.filter((r) => r.status === 'completed').length;
  const pendingCount = requests.filter((r) => r.status === 'pending' || r.status === 'partially_approved').length;
  const rejectedCount = requests.filter((r) => r.status === 'rejected').length;

  // Department statistics calculation (% approved)
  const getDeptStats = (dept: string) => {
    let total = 0;
    let approved = 0;
    requests.forEach((req) => {
      const item = req.items?.find((i) => i.department === dept);
      if (item) {
        total++;
        if (item.status === 'approved') approved++;
      }
    });
    const pct = total > 0 ? Math.round((approved / total) * 100) : 100;
    return { total, approved, pct };
  };

  const libraryStats = getDeptStats('library');
  const hostelStats = getDeptStats('hostel');
  const sportsStats = getDeptStats('sports');
  const accountsStats = getDeptStats('accounts');

  return (
    <div className="py-6 space-y-8 max-w-7xl mx-auto">
      {/* Admin Header */}
      <section className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Institutional Control Center
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-white">
            Administrative Operations & Oversight
          </h1>
          <p className="text-xs text-slate-400">
            Clearance monitoring, audit records, and certificate verification
          </p>
        </div>

        <div className="text-xs bg-white/10 px-4 py-2.5 rounded-2xl backdrop-blur text-right">
          <span className="text-slate-400 block">Administrator:</span>
          <span className="font-bold text-white text-sm">{user?.full_name || 'Dr. P. Venkat Rao'}</span>
        </div>
      </section>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        {[
          { key: 'overview', label: 'Overview & KPIs', icon: Activity },
          { key: 'students', label: `Students (${students.length})`, icon: Users },
          { key: 'requests', label: `Clearance Requests (${requests.length})`, icon: FileCheck },
          { key: 'certificates', label: `Certificates (${certificates.length})`, icon: Award },
          { key: 'audit', label: `Audit Trail (${auditLogs.length})`, icon: Shield },
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
                isSelected
                  ? 'bg-emerald-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-in fade-in duration-150">
          {/* Main KPI Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Students</span>
              <div className="text-2xl font-extrabold text-slate-900">{students.length}</div>
              <span className="text-[11px] text-slate-500">Graduating batch</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Requests</span>
              <div className="text-2xl font-extrabold text-emerald-900">{requests.length}</div>
              <span className="text-[11px] text-emerald-600">Total initiated</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">Completed</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              </div>
              <div className="text-2xl font-extrabold text-emerald-700">{completedCount}</div>
              <span className="text-[11px] text-emerald-900">100% Cleared</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-amber-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-800">Pending</span>
                <Clock className="w-3.5 h-3.5 text-amber-600" />
              </div>
              <div className="text-2xl font-extrabold text-amber-600">{pendingCount}</div>
              <span className="text-[11px] text-amber-900">In review</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-rose-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-rose-800">Rejected</span>
                <XCircle className="w-3.5 h-3.5 text-rose-600" />
              </div>
              <div className="text-2xl font-extrabold text-rose-600">{rejectedCount}</div>
              <span className="text-[11px] text-rose-900">Action pending</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-teal-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-teal-800">Certificates</span>
                <Award className="w-3.5 h-3.5 text-teal-600" />
              </div>
              <div className="text-2xl font-extrabold text-teal-700">{certificates.length}</div>
              <span className="text-[11px] text-teal-900">QR issued</span>
            </div>
          </div>

          {/* Department Approval Performance Rates */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm font-serif">
              Departmental Clearance Turnaround & Approval Rates
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              {[
                { name: 'Central Library', icon: BookOpen, stats: libraryStats, color: 'text-emerald-700 bg-emerald-50' },
                { name: 'Hostel & Mess', icon: Home, stats: hostelStats, color: 'text-amber-700 bg-amber-50' },
                { name: 'Sports & Games', icon: Trophy, stats: sportsStats, color: 'text-emerald-700 bg-emerald-50' },
                { name: 'Finance & Accounts', icon: Wallet, stats: accountsStats, color: 'text-amber-700 bg-amber-50' },
              ].map((d) => (
                <div key={d.name} className="p-4 rounded-2xl border border-slate-200/80 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${d.color}`}>
                        <d.icon className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-slate-800">{d.name}</span>
                    </div>
                    <span className="font-bold text-slate-900">{d.stats.pct}%</span>
                  </div>

                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${d.stats.pct}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Approved: {d.stats.approved}</span>
                    <span>Total: {d.stats.total}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity Audit Feed Preview */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm font-serif">Recent System Activity</h3>
              <button
                onClick={() => setActiveTab('audit')}
                className="text-xs text-emerald-700 hover:text-emerald-900 font-semibold"
              >
                View full audit log →
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {auditLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800">{log.action.replace('_', ' ')}</span>
                      <span className="text-[11px] text-slate-400">•</span>
                      <span className="text-slate-500">{log.user_name || 'System'}</span>
                    </div>
                    <p className="text-slate-600">{log.description}</p>
                  </div>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap">
                    {formatRelativeTime(log.created_at)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: STUDENTS */}
      {activeTab === 'students' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-base font-serif">Registered Students Roster</h3>
            <span className="text-xs text-slate-500">{students.length} students enrolled</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold">
                <tr>
                  <th className="p-3">Student Roll & Name</th>
                  <th className="p-3">Course & Branch</th>
                  <th className="p-3">Webmail</th>
                  <th className="p-3">Clearance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((stu) => {
                  const req = requests.find((r) => r.student_id === stu.id);
                  return (
                    <tr key={stu.id} className="hover:bg-slate-50">
                      <td className="p-3">
                        <span className="font-bold text-slate-900 block">{stu.full_name}</span>
                        <code className="font-mono text-[11px] font-bold text-emerald-900">{stu.student_id}</code>
                      </td>
                      <td className="p-3 text-slate-700">
                        <span>{stu.course}</span> — <span className="text-slate-500">{stu.branch}</span>
                      </td>
                      <td className="p-3 font-mono text-slate-600">{stu.email}</td>
                      <td className="p-3">
                        <StatusBadge status={req?.status || 'Not Started'} size="sm" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: CLEARANCES */}
      {activeTab === 'requests' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="font-bold text-slate-900 text-base font-serif">
            All Student Clearance Applications
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold">
                <tr>
                  <th className="p-3">Applicant</th>
                  <th className="p-3">Submitted</th>
                  <th className="p-3">Overall Status</th>
                  <th className="p-3">Library</th>
                  <th className="p-3">Hostel</th>
                  <th className="p-3">Sports</th>
                  <th className="p-3">Accounts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((r) => {
                  const lib = r.items?.find((i) => i.department === 'library')?.status || 'pending';
                  const hst = r.items?.find((i) => i.department === 'hostel')?.status || 'pending';
                  const spt = r.items?.find((i) => i.department === 'sports')?.status || 'pending';
                  const acc = r.items?.find((i) => i.department === 'accounts')?.status || 'pending';
                  return (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="p-3">
                        <span className="font-bold text-slate-900 block">{r.student?.full_name}</span>
                        <span className="font-mono text-emerald-900 text-[11px] font-bold">{r.student?.student_id}</span>
                      </td>
                      <td className="p-3 text-slate-500">{formatDate(r.submitted_at)}</td>
                      <td className="p-3">
                        <StatusBadge status={r.status} size="sm" />
                      </td>
                      <td className="p-3"><StatusBadge status={lib} size="sm" /></td>
                      <td className="p-3"><StatusBadge status={hst} size="sm" /></td>
                      <td className="p-3"><StatusBadge status={spt} size="sm" /></td>
                      <td className="p-3"><StatusBadge status={acc} size="sm" /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: CERTIFICATES */}
      {activeTab === 'certificates' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="font-bold text-slate-900 text-base font-serif">
            Issued No-Dues Certificates Registry
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold">
                <tr>
                  <th className="p-3">Certificate ID</th>
                  <th className="p-3">Recipient Student</th>
                  <th className="p-3">Date Issued</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Verification Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {certificates.map((cert) => (
                  <tr key={cert.id} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-emerald-950">{cert.certificate_id}</td>
                    <td className="p-3">
                      <span className="font-bold text-slate-900 block">{cert.student?.full_name}</span>
                      <span className="text-slate-400 font-mono text-[11px]">{cert.student?.student_id}</span>
                    </td>
                    <td className="p-3 text-slate-500">{formatDate(cert.issued_at)}</td>
                    <td className="p-3">
                      <StatusBadge status={cert.status} size="sm" />
                    </td>
                    <td className="p-3 text-right">
                      <Link
                        to={`/verify/${cert.certificate_id}`}
                        className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900 font-semibold"
                      >
                        <span>Verify Record</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 5: AUDIT LOGS */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="font-bold text-slate-900 text-base font-serif">
            System Security & Compliance Audit Log
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold">
                <tr>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Actor / Officer</th>
                  <th className="p-3">Action Type</th>
                  <th className="p-3">Audit Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="p-3 text-slate-400 whitespace-nowrap font-sans">
                      {formatDateTime(log.created_at)}
                    </td>
                    <td className="p-3 font-sans font-semibold text-slate-800">
                      {log.user_name || 'System'}
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold text-[11px]">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-3 font-sans text-slate-700">{log.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
