import React from 'react';
import { BookOpen, Home, Trophy, Wallet, CheckCircle2, Clock, XCircle, Copy, Check } from 'lucide-react';
import { ClearanceItem, DepartmentType } from '../../types/database';
import { StatusBadge } from '../ui/StatusBadge';
import { formatDateTime } from '../../utils/formatDate';

interface ClearanceTimelineProps {
  items: ClearanceItem[];
}

const DEPT_INFO: Record<
  DepartmentType,
  {
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    bgGradient: string;
  }
> = {
  library: {
    title: 'Central Library',
    description: 'Book return status, library card surrender & overdue fine settlements',
    icon: BookOpen,
    bgGradient: 'from-emerald-600 to-teal-700',
  },
  hostel: {
    title: 'Hostel & Mess Administration',
    description: 'Room inventory verification, key handover & mess fee clearance',
    icon: Home,
    bgGradient: 'from-amber-600 to-orange-700',
  },
  sports: {
    title: 'Department of Physical Education & Sports',
    description: 'Sports equipment return, tournament jersey surrender & gym clearance',
    icon: Trophy,
    bgGradient: 'from-emerald-600 to-teal-700',
  },
  accounts: {
    title: 'Finance & Accounts Branch',
    description: 'Tuition fees, examination fees, lab caution deposits & final ledger',
    icon: Wallet,
    bgGradient: 'from-amber-600 to-orange-800',
  },
};

export const ClearanceTimeline: React.FC<ClearanceTimelineProps> = ({ items }) => {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const departments: DepartmentType[] = ['library', 'hostel', 'sports', 'accounts'];

  return (
    <div className="space-y-4">
      {departments.map((deptKey, index) => {
        const deptInfo = DEPT_INFO[deptKey];
        const item = items.find((i) => i.department === deptKey);
        const status = item?.status || 'pending';
        const Icon = deptInfo.icon;

        return (
          <div
            key={deptKey}
            className={`relative rounded-xl border transition-all duration-200 p-5 ${
              status === 'approved'
                ? 'bg-white border-emerald-200 shadow-sm'
                : status === 'rejected'
                ? 'bg-rose-50/40 border-rose-200 shadow-sm'
                : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              {/* Department Info & Icon */}
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center text-white shrink-0 shadow-sm bg-gradient-to-br ${deptInfo.bgGradient}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Department {index + 1} of 4
                    </span>
                    <span className="text-slate-300">•</span>
                    <h3 className="font-semibold text-slate-900 text-base">{deptInfo.title}</h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{deptInfo.description}</p>
                </div>
              </div>

              {/* Status Badge */}
              <div className="shrink-0 self-start md:self-auto">
                <StatusBadge status={status} size="lg" />
              </div>
            </div>

            {/* Department Details / Review Info */}
            <div className="mt-4 pt-3.5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {status === 'approved' && (
                <>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Reviewed by:</span>
                      <strong className="text-slate-800 font-medium">
                        {item?.reviewer_name || 'Department Officer'}
                      </strong>
                    </div>
                    <div className="text-slate-500">
                      <span>Approved on: </span>
                      <span className="text-slate-700">{formatDateTime(item?.reviewed_at)}</span>
                    </div>
                    {item?.remarks && (
                      <div className="text-slate-600 italic bg-slate-50 p-2 rounded border border-slate-100 mt-1">
                        "{item.remarks}"
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col md:items-end justify-center">
                    <div className="bg-emerald-50 border border-emerald-200/80 rounded-lg px-3 py-2 text-right">
                      <span className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider block">
                        Digital Verification ID
                      </span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <code className="font-mono font-bold text-xs text-emerald-950">
                          {item?.verification_id || 'VERIFIED'}
                        </code>
                        {item?.verification_id && (
                          <button
                            onClick={() => copyToClipboard(item.verification_id!)}
                            className="p-1 hover:bg-emerald-200/50 rounded text-emerald-700 transition-colors"
                            title="Copy Verification ID"
                          >
                            {copiedId === item.verification_id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-700" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {status === 'pending' && (
                <div className="col-span-full flex items-center gap-2 text-slate-500 bg-amber-50/50 p-2.5 rounded-lg border border-amber-100">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    Awaiting review and verification by the {deptInfo.title} staff. Clearance requests are typically processed within 24-48 business hours.
                  </span>
                </div>
              )}

              {status === 'rejected' && (
                <div className="col-span-full">
                  <div className="bg-rose-50 border border-rose-200 rounded-lg p-3.5 space-y-1.5">
                    <div className="flex items-center gap-2 font-semibold text-rose-800">
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>Clearance Rejected by {deptInfo.title}</span>
                    </div>
                    <div className="text-slate-700 bg-white/80 p-2.5 rounded border border-rose-200/60 font-medium">
                      <span className="text-rose-900 font-bold block text-[11px] uppercase tracking-wider mb-0.5">
                        Reason for rejection:
                      </span>
                      {item?.rejection_reason || 'Department clearance requirements were not satisfied.'}
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-slate-500 text-[11px] pt-1">
                      <span>Reviewed by: <strong>{item?.reviewer_name || 'Department Officer'}</strong></span>
                      <span>•</span>
                      <span>Reviewed on: {formatDateTime(item?.reviewed_at)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
