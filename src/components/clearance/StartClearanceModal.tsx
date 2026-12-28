import React from 'react';
import { X, Send, AlertTriangle, ShieldCheck } from 'lucide-react';

interface StartClearanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  loading: boolean;
  studentName?: string;
  studentId?: string;
}

export const StartClearanceModal: React.FC<StartClearanceModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  studentName,
  studentId,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="px-6 py-5 bg-gradient-to-r from-emerald-900 to-teal-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-800/60 rounded-lg">
              <ShieldCheck className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Start No-Dues Clearance</h2>
              <p className="text-xs text-emerald-200">Clearline secure portal</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="text-emerald-200 hover:text-white p-1 rounded-lg hover:bg-emerald-800/40 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
            <p className="text-xs font-semibold text-emerald-900 uppercase tracking-wider mb-1">
              Applicant Credentials
            </p>
            <div className="flex justify-between text-sm">
              <span className="text-slate-600 font-medium">{studentName || 'Student'}</span>
              <span className="font-mono font-bold text-emerald-950">{studentId || 'ID'}</span>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-slate-900">
              Submit a No-Dues request to Library, Hostel, Sports, and Accounts?
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Upon submission, 4 separate institutional clearance requests will be created and forwarded simultaneously to the respective department clearance officers.
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 pt-1">
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200/60">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span>Central Library</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200/60">
                <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                <span>Hostel Administration</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200/60">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span>Sports & Games</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200/60">
                <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                <span>Finance & Accounts</span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p>
              Please ensure you have returned all physical assets, library books, and room keys before submitting.
            </p>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-5 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-xl shadow-sm hover:shadow transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Submitting Request...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Confirm & Submit Request
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
