import React, { useState } from 'react';
import { X, CheckCircle2, XCircle, AlertTriangle, FileText } from 'lucide-react';
import { DepartmentType } from '../../types/database';

interface DepartmentReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'approve' | 'reject';
  department: DepartmentType;
  studentName: string;
  studentId: string;
  onConfirm: (data: { remarks?: string; rejectionReason?: string }) => Promise<void>;
  loading: boolean;
}

export const DepartmentReviewModal: React.FC<DepartmentReviewModalProps> = ({
  isOpen,
  onClose,
  type,
  department,
  studentName,
  studentId,
  onConfirm,
  loading,
}) => {
  const [remarks, setRemarks] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const deptTitle = department.charAt(0).toUpperCase() + department.slice(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (type === 'reject' && !rejectionReason.trim()) {
      setError('A detailed reason for rejection is mandatory.');
      return;
    }
    setError(null);
    await onConfirm({
      remarks: remarks.trim(),
      rejectionReason: rejectionReason.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200">
        <div
          className={`px-6 py-5 text-white flex items-center justify-between ${
            type === 'approve' ? 'bg-emerald-700' : 'bg-rose-700'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              {type === 'approve' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-200" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-200" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-bold">
                {type === 'approve'
                  ? `Confirm ${deptTitle} Clearance Approval`
                  : `Reject ${deptTitle} Clearance`}
              </h2>
              <p className="text-xs text-white/80">Departmental Officer Action</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 flex justify-between items-center text-xs">
            <div>
              <span className="text-slate-400 font-medium block">Applicant</span>
              <span className="font-semibold text-slate-800 text-sm">{studentName}</span>
            </div>
            <div className="text-right">
              <span className="text-slate-400 font-medium block">Student ID</span>
              <span className="font-mono font-bold text-slate-900 text-sm">{studentId}</span>
            </div>
          </div>

          {type === 'approve' ? (
            <div className="space-y-3">
              <p className="text-sm text-slate-700">
                Are you sure you want to approve <strong>{deptTitle} Clearance</strong> for this student?
              </p>
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900 leading-relaxed">
                ✓ A unique digital verification ID (e.g.,{' '}
                <code className="font-mono font-bold text-emerald-950">{deptTitle.slice(0, 3).toUpperCase()}-2026-XXXXX</code>) will be generated and signed on behalf of your department.
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Optional Remarks / Notes for Student
                </label>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="e.g. All borrowed books returned. No dues found."
                  className="w-full text-xs p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  rows={2}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 flex gap-2.5 text-xs text-rose-900">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>
                  Rejecting this request will mark the student's clearance as <strong>Rejected</strong>. They will receive an instant notification with the reason specified below.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Reason for Rejection <span className="text-rose-600">* Mandatory</span>
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => {
                    setRejectionReason(e.target.value);
                    if (error) setError(null);
                  }}
                  required
                  placeholder="Provide precise details (e.g. 2 books overdue: Discrete Math & OS Concepts, please return them before approval)."
                  className="w-full text-xs p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-600 focus:outline-none"
                  rows={3}
                />
                {error && <p className="text-xs text-rose-600 font-medium mt-1">{error}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Department Internal Remarks (Optional)
                </label>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Internal audit notes"
                  className="w-full text-xs p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-600 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`px-5 py-2 text-xs font-semibold text-white rounded-xl shadow-sm hover:shadow transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                type === 'approve'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {loading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing...
                </>
              ) : type === 'approve' ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Approve Clearance
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4" />
                  Confirm Rejection
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
