import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { useStudentClearance } from '../hooks/useClearance';
import { ClearanceTimeline } from '../components/clearance/ClearanceTimeline';
import { CertificateView } from '../components/certificates/CertificateView';
import { Award, FileCheck, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from '../utils/formatDate';

export const ClearancePage: React.FC = () => {
  const { user } = useAuth();
  const { request, items, certificate, loading, isComplete } = useStudentClearance(user?.id);

  if (loading) {
    return (
      <div className="py-12 space-y-4 animate-pulse">
        <div className="h-20 bg-slate-200 rounded-2xl" />
        <div className="h-64 bg-slate-200 rounded-2xl" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="py-16 text-center space-y-4">
        <FileCheck className="w-12 h-12 text-slate-300 mx-auto" />
        <h2 className="text-xl font-bold text-slate-800">No Clearance Request in Progress</h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          You haven't initiated a No-Dues clearance request yet. Go to your dashboard to start.
        </p>
        <Link
          to="/student/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-900 text-white rounded-xl text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Go to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="py-6 space-y-8 max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Link to="/student/dashboard" className="hover:text-emerald-900">Dashboard</Link>
            <span>/</span>
            <span className="text-slate-700 font-medium">Clearance Lifecycle</span>
          </div>
          <h1 className="text-2xl font-bold font-serif text-slate-900">
            No-Dues Clearance Status
          </h1>
        </div>

        <div className="text-xs text-slate-500 text-right">
          <p>Request Reference: <code className="font-mono font-bold text-slate-800">{request.id}</code></p>
          <p>Submitted: {formatDate(request.submitted_at)}</p>
        </div>
      </div>

      {/* Certificate banner if ready */}
      {isComplete && certificate && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-800 bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
            <Award className="w-5 h-5 text-emerald-600 shrink-0" />
            <div className="text-xs">
              <strong className="block text-sm">Clearance Fully Completed</strong>
              All four departments have approved your clearance. Your official credential has been signed and issued.
            </div>
          </div>
          <CertificateView certificate={certificate} request={request} />
        </div>
      )}

      {/* Timeline of all four departments */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900">Department Clearances Detail</h2>
        <ClearanceTimeline items={items} />
      </div>
    </div>
  );
};
