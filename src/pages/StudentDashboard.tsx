import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useStudentClearance } from '../hooks/useClearance';
import { ClearanceTimeline } from '../components/clearance/ClearanceTimeline';
import { StartClearanceModal } from '../components/clearance/StartClearanceModal';
import { CertificateView } from '../components/certificates/CertificateView';
import {
  CheckCircle2,
  Clock,
  XCircle,
  FilePlus2,
  Award,
  AlertTriangle,
  GraduationCap,
  Calendar,
  Layers,
  ArrowUpRight,
} from 'lucide-react';
import { formatDate } from '../utils/formatDate';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const {
    request,
    items,
    certificate,
    loading,
    submitting,
    approvedCount,
    rejectedCount,
    pendingCount,
    isComplete,
    hasRejection,
    submitRequest,
  } = useStudentClearance(user?.id);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const handleStartClearance = async () => {
    const res = await submitRequest();
    if (res.success) {
      setIsModalOpen(false);
    }
  };

  const progressPercent = Math.round((approvedCount / 4) * 100);

  if (loading) {
    return (
      <div className="py-12 space-y-6 animate-pulse">
        <div className="h-28 bg-slate-200 rounded-3xl" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="h-24 bg-slate-200 rounded-2xl" />
          <div className="h-24 bg-slate-200 rounded-2xl" />
          <div className="h-24 bg-slate-200 rounded-2xl" />
          <div className="h-24 bg-slate-200 rounded-2xl" />
        </div>
        <div className="h-64 bg-slate-200 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8 py-6">
      {/* Student Welcome Header Banner */}
      <section className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-900/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-300">
              Student Clearance Dashboard
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-white">
              {getGreeting()}, {user?.full_name}
            </h1>

            {/* Academic Credentials */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs text-emerald-100 pt-1">
              <span className="flex items-center gap-1.5 font-mono bg-white/10 px-2.5 py-1 rounded-lg">
                <strong>ID:</strong> {user?.student_id || '—'}
              </span>
              <span className="hidden sm:inline text-emerald-300">•</span>
              <span className="flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-amber-300" />
                {user?.course || 'B.Tech'} — {user?.branch || 'Computer Science & Engineering'}
              </span>
              <span className="hidden sm:inline text-emerald-300">•</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-300" />
                {user?.year || '4th Year (Batch 2022-2026)'}
              </span>
            </div>
          </div>

          {/* Action: Start No-Dues button if no active request */}
          {!request ? (
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold rounded-2xl shadow-lg hover:shadow-amber-400/20 transition-all flex items-center justify-center gap-2 text-sm shrink-0 active:scale-95"
            >
              <FilePlus2 className="w-4 h-4" />
              <span>Start No-Dues Clearance</span>
            </button>
          ) : isComplete ? (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <div className="bg-emerald-500/20 border border-emerald-400/30 rounded-2xl px-5 py-3 text-emerald-300 flex items-center gap-3">
                <Award className="w-6 h-6 text-emerald-400" />
                <div>
                  <span className="text-xs uppercase tracking-wider font-bold block text-emerald-200">Status</span>
                  <span className="text-sm font-bold text-white">Clearance Completed</span>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(true)}
                className="px-5 py-3 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 text-xs"
              >
                <FilePlus2 className="w-4 h-4" />
                <span>Start New Clearance</span>
              </button>
            </div>
          ) : hasRejection ? (
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-5 py-3 bg-rose-500 hover:bg-rose-400 text-white font-bold rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 text-xs shrink-0"
            >
              <FilePlus2 className="w-4 h-4" />
              <span>Re-Apply Clearance</span>
            </button>
          ) : (
            <div className="bg-emerald-800/60 border border-emerald-700/50 rounded-2xl px-5 py-3 text-emerald-200 flex items-center gap-3 shrink-0">
              <Clock className="w-5 h-5 text-amber-300 animate-spin" />
              <div>
                <span className="text-xs uppercase tracking-wider font-bold block text-emerald-300">
                  Live Request
                </span>
                <span className="text-xs font-semibold text-white">
                  Submitted {formatDate(request.submitted_at)}
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* When student hasn't started clearance yet */}
      {!request && (
        <section className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center space-y-5 shadow-sm">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-900 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
            <FilePlus2 className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h2 className="text-xl font-bold font-serif text-slate-900">
              No Active Clearance Request Found
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Graduating or semester-completing students can initiate a digital No-Dues clearance request to Central Library, Hostel, Sports, and Accounts with a single click.
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-3.5 bg-emerald-900 hover:bg-emerald-800 active:bg-emerald-950 text-white font-bold text-sm rounded-xl shadow-md transition-all inline-flex items-center gap-2"
          >
            <span>Start No-Dues Clearance Now</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* Main KPI Cards */}
      {request && (
        <>
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* KPI 1: Overall Clearance Progress */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Clearance Progress
                </span>
                <span className="text-xs font-bold text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded-full">
                  {progressPercent}%
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900">
                  {approvedCount} <span className="text-lg font-medium text-slate-400">/ 4</span>
                </span>
                <span className="text-xs font-semibold text-slate-500">Approved</span>
              </div>
              {/* Progress bar */}
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    hasRejection
                      ? 'bg-rose-500'
                      : isComplete
                      ? 'bg-emerald-500'
                      : 'bg-emerald-600'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* KPI 2: Approved Departments */}
            <div className="bg-white p-5 rounded-2xl border border-emerald-200/80 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                  Approved
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-3xl font-extrabold text-emerald-700">{approvedCount}</div>
              <p className="text-[11px] text-emerald-900">
                {approvedCount === 4
                  ? 'All 4 departments cleared ✓'
                  : `${4 - approvedCount} departments remaining`}
              </p>
            </div>

            {/* KPI 3: Pending Approvals */}
            <div className="bg-white p-5 rounded-2xl border border-amber-200/80 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                  Pending Review
                </span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-3xl font-extrabold text-amber-600">{pendingCount}</div>
              <p className="text-[11px] text-amber-900">Under officer evaluation</p>
            </div>

            {/* KPI 4: Rejected / Attention */}
            <div className="bg-white p-5 rounded-2xl border border-rose-200/80 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-rose-800">
                  Action Required
                </span>
                <XCircle className="w-4 h-4 text-rose-600" />
              </div>
              <div className="text-3xl font-extrabold text-rose-600">{rejectedCount}</div>
              <p className="text-[11px] text-rose-900">
                {rejectedCount > 0 ? 'Review rejection reasons below' : 'Zero dues rejected'}
              </p>
            </div>
          </section>

          {/* Rejection Alert Banner if any department rejected */}
          {hasRejection && (
            <div className="bg-rose-50 border border-rose-300 rounded-2xl p-5 flex items-start gap-4 shadow-sm animate-in fade-in duration-300">
              <div className="p-2 bg-rose-100 text-rose-700 rounded-xl shrink-0 mt-0.5">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1 flex-1">
                <h3 className="font-bold text-rose-900 text-sm">
                  Clearance Action Required: One or more departments rejected clearance
                </h3>
                <p className="text-xs text-rose-800 leading-relaxed">
                  Please examine the rejection details highlighted in the departmental timeline below, clear the specified outstanding asset or fee, and re-apply for verification.
                </p>
              </div>
            </div>
          )}

          {/* Completed Certificate Section (Section 16: Automatic Certificate Generation) */}
          {isComplete && certificate && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-600" />
                  <h2 className="text-lg font-bold font-serif text-slate-900">
                    Official No-Dues Certificate Issued
                  </h2>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  ID: {certificate.certificate_id}
                </span>
              </div>

              <CertificateView certificate={certificate} request={request} />
            </section>
          )}

          {/* Clearance Status Component / Timeline (Section 11) */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h2 className="text-lg font-bold font-serif text-slate-900">
                  Departmental Clearance Timeline
                </h2>
                <p className="text-xs text-slate-500">
                  Real-time status updates from Library, Hostel, Sports, and Accounts
                </p>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                Submitted: {formatDate(request.submitted_at)}
              </span>
            </div>

            <ClearanceTimeline items={items} />
          </section>
        </>
      )}

      {/* Start Clearance Modal */}
      <StartClearanceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleStartClearance}
        loading={submitting}
        studentName={user?.full_name}
        studentId={user?.student_id || undefined}
      />
    </div>
  );
};
