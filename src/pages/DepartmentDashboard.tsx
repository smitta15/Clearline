import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getDepartmentRequests, updateDepartmentClearanceItem } from '../lib/api';
import { ClearanceRequest, ClearanceItem, Profile, DepartmentType, ItemStatus } from '../types/database';
import { StatusBadge } from '../components/ui/StatusBadge';
import { DepartmentReviewModal } from '../components/clearance/DepartmentReviewModal';
import { formatDate, formatDateTime } from '../utils/formatDate';
import {
  BookOpen,
  Home,
  Trophy,
  Wallet,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Layers,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  User,
} from 'lucide-react';

export const DepartmentDashboard: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const department: DepartmentType = user?.department || 'library';

  const [requestsData, setRequestsData] = useState<
    { request: ClearanceRequest; item: ClearanceItem; student: Profile }[]
  >([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<{
    item: ClearanceItem;
    student: Profile;
    type: 'approve' | 'reject';
  } | null>(null);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getDepartmentRequests(department);
      setRequestsData(data);
    } catch (err) {
      console.error('Failed to load department requests', err);
    } finally {
      setLoading(false);
    }
  }, [department]);

  useEffect(() => {
    fetchRequests();

    const handleUpdate = () => {
      fetchRequests();
    };

    window.addEventListener('clearance_update', handleUpdate);
    return () => window.removeEventListener('clearance_update', handleUpdate);
  }, [fetchRequests]);

  const handleReviewConfirm = async (data: { remarks?: string; rejectionReason?: string }) => {
    if (!selectedItem || !user) return;
    setActionLoading(true);
    try {
      const res = await updateDepartmentClearanceItem({
        itemId: selectedItem.item.id,
        status: selectedItem.type === 'approve' ? 'approved' : 'rejected',
        reviewerProfile: user,
        remarks: data.remarks,
        rejectionReason: data.rejectionReason,
      });

      if (res.error) {
        alert(res.error);
        setActionLoading(false);
        return;
      }

      setActionFeedback(
        `Successfully ${selectedItem.type === 'approve' ? 'approved' : 'rejected'} clearance for ${
          selectedItem.student.full_name
        }.`
      );
      setTimeout(() => setActionFeedback(null), 4000);
      setSelectedItem(null);
      await fetchRequests();
    } catch (err: any) {
      alert(err.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const deptMeta: Record<DepartmentType, { title: string; icon: any; color: string; desc: string }> = {
    library: {
      title: 'Central Library Clearance',
      icon: BookOpen,
      color: 'from-emerald-900 to-teal-950',
      desc: 'Verify book returns, library card surrender, and fines settlement',
    },
    hostel: {
      title: 'Hostel & Mess Clearance',
      icon: Home,
      color: 'from-amber-900 to-orange-950',
      desc: 'Verify room handover, key surrenders, and mess fee statements',
    },
    sports: {
      title: 'Sports & Games Clearance',
      icon: Trophy,
      color: 'from-emerald-900 to-teal-950',
      desc: 'Verify sports kit returns, tournament uniforms, and gym equipment',
    },
    accounts: {
      title: 'Finance & Accounts Clearance',
      icon: Wallet,
      color: 'from-amber-900 to-slate-950',
      desc: 'Verify tuition balances, examination dues, and caution deposit release',
    },
  };

  const currentMeta = deptMeta[department];
  const DeptIcon = currentMeta.icon;

  // Filter requests
  const filtered = requestsData.filter(({ request, item, student }) => {
    const matchesSearch =
      student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (student.student_id && student.student_id.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.verification_id && item.verification_id.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Metrics
  const totalCount = requestsData.length;
  const pendingCount = requestsData.filter((r) => r.item.status === 'pending').length;
  const approvedCount = requestsData.filter((r) => r.item.status === 'approved').length;
  const rejectedCount = requestsData.filter((r) => r.item.status === 'rejected').length;

  if (location.pathname === '/department/dashboard') {
    return <div className="mx-auto max-w-6xl space-y-7 py-6 sm:py-10">
      <header className="rounded-3xl bg-gradient-to-r from-emerald-950 to-teal-900 p-6 text-white sm:p-9"><p className="text-xs font-semibold uppercase tracking-[.18em] text-amber-300">Department overview</p><h1 className="mt-2 text-2xl font-bold sm:text-3xl">{currentMeta.title}</h1><p className="mt-2 max-w-2xl text-sm text-emerald-100">{currentMeta.desc}. Track your queue and open requests that need review.</p></header>
      {loading ? <div role="status" className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-slate-500">Loading department summary…</div> : <>
        <section className="grid gap-4 sm:grid-cols-3">
          {[['Pending review',pendingCount,'text-amber-700'],['Approved',approvedCount,'text-emerald-700'],['Rejected',rejectedCount,'text-rose-700']].map(([label,count,color])=><article key={String(label)} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{label}</p><p className={`mt-2 text-3xl font-bold ${color}`}>{count}</p></article>)}
        </section>
        <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-7"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-lg font-bold text-slate-900">Request queue</h2><p className="mt-1 text-sm text-slate-500">{totalCount} clearance items are assigned to your department.</p></div><Link to="/department/requests" className="inline-flex items-center justify-center rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">Review requests</Link></div>
          {pendingCount > 0 && <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">{pendingCount} {pendingCount === 1 ? 'request is' : 'requests are'} waiting for your review.</div>}
          {totalCount === 0 && <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No requests have been assigned yet.</p>}
        </section>
      </>}
    </div>;
  }

  return (
    <div className="py-6 space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <section className={`bg-gradient-to-r ${currentMeta.color} text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-white/10 relative overflow-hidden`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-300">
                Departmental Clearance Desk
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/10 rounded-xl">
                <DeptIcon className="w-6 h-6 text-amber-300" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold font-serif text-white">
                  {currentMeta.title}
                </h1>
                <p className="text-xs text-slate-300">{currentMeta.desc}</p>
              </div>
            </div>
          </div>

          <div className="text-left sm:text-right text-xs text-white/80 bg-white/10 px-4 py-2.5 rounded-2xl backdrop-blur">
            <span className="text-slate-400 block">Logged in Reviewer:</span>
            <span className="font-bold text-white text-sm">{user?.full_name}</span>
          </div>
        </div>
      </section>

      {/* Success Feedback Toast */}
      {actionFeedback && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-2xl p-4 flex items-center gap-3 text-xs font-semibold animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionFeedback}</span>
        </div>
      )}

      {/* KPI Stats Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Requests
          </span>
          <div className="text-3xl font-extrabold text-slate-900">{totalCount}</div>
          <p className="text-[11px] text-slate-500">Applications submitted</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-800">
              Pending Review
            </span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-3xl font-extrabold text-amber-600">{pendingCount}</div>
          <p className="text-[11px] text-amber-900">Awaiting your decision</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
              Approved
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-700">{approvedCount}</div>
          <p className="text-[11px] text-emerald-900">Clearances issued</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-rose-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-800">
              Rejected
            </span>
            <XCircle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-3xl font-extrabold text-rose-600">{rejectedCount}</div>
          <p className="text-[11px] text-rose-900">Requires dues settlement</p>
        </div>
      </section>

      {/* Filter and Search Bar */}
      <section className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Student ID, Name..."
            className="w-full text-xs pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs font-semibold text-slate-400 hidden lg:inline">Filter:</span>
          {['all', 'pending', 'approved', 'rejected'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-colors whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-emerald-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status === 'all' ? 'All Requests' : status}
            </button>
          ))}
        </div>
      </section>

      {/* Requests Table (Section 13) */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold">
              <tr>
                <th className="p-4">Student Roll & Name</th>
                <th className="p-4">Degree & Branch</th>
                <th className="p-4">Request Date</th>
                <th className="p-4">Department Status</th>
                <th className="p-4">Verification ID / Remarks</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-semibold text-slate-700">No clearance requests found</p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {searchTerm || statusFilter !== 'all'
                        ? 'Try clearing search or status filters.'
                        : 'No students have submitted requests yet.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map(({ request, item, student }) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200 flex items-center justify-center font-bold text-xs shrink-0">
                          {student.full_name.charAt(0)}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 text-xs block">
                            {student.full_name}
                          </span>
                          <span className="font-mono text-[11px] font-bold text-emerald-800">
                            {student.student_id}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 text-slate-700">
                      <span className="font-medium block">{student.course}</span>
                      <span className="text-[11px] text-slate-400">{student.branch}</span>
                    </td>

                    <td className="p-4 text-slate-500">
                      <span>{formatDate(request.submitted_at)}</span>
                    </td>

                    <td className="p-4">
                      <StatusBadge status={item.status} size="sm" />
                    </td>

                    <td className="p-4 max-w-xs">
                      {item.status === 'approved' && (
                        <div className="space-y-0.5">
                          <code className="font-mono text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded text-[11px] font-bold block w-fit">
                            {item.verification_id}
                          </code>
                          {item.remarks && (
                            <span className="text-[11px] text-slate-500 truncate block">
                              "{item.remarks}"
                            </span>
                          )}
                        </div>
                      )}
                      {item.status === 'rejected' && (
                        <div className="text-[11px] text-rose-700 bg-rose-50 p-1.5 rounded border border-rose-100 line-clamp-2">
                          <strong>Reason:</strong> {item.rejection_reason}
                        </div>
                      )}
                      {item.status === 'pending' && (
                        <span className="text-slate-400 italic text-[11px]">Ready for officer review</span>
                      )}
                    </td>

                    <td className="p-4 text-right">
                      {item.status === 'pending' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() =>
                              setSelectedItem({
                                item,
                                student,
                                type: 'approve',
                              })
                            }
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs shadow-sm transition-colors flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() =>
                              setSelectedItem({
                                item,
                                student,
                                type: 'reject',
                              })
                            }
                            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-semibold text-xs shadow-sm transition-colors flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() =>
                            setSelectedItem({
                              item,
                              student,
                              type: item.status === 'approved' ? 'reject' : 'approve',
                            })
                          }
                          className="text-xs text-emerald-700 hover:text-emerald-900 font-semibold hover:underline"
                        >
                          Modify Status
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Review Modal for Approval / Rejection (Section 14) */}
      {selectedItem && (
        <DepartmentReviewModal
          isOpen={true}
          onClose={() => setSelectedItem(null)}
          type={selectedItem.type}
          department={department}
          studentName={selectedItem.student.full_name}
          studentId={selectedItem.student.student_id || 'ID'}
          onConfirm={handleReviewConfirm}
          loading={actionLoading}
        />
      )}
    </div>
  );
};
