import React from 'react';
import { CheckCircle2, Clock, XCircle, AlertCircle } from 'lucide-react';
import { ItemStatus, RequestStatus, CertificateStatus } from '../../types/database';

interface StatusBadgeProps {
  status: ItemStatus | RequestStatus | CertificateStatus | string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  showIcon = true,
}) => {
  const normalized = status.toLowerCase();

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3 py-1.5',
  };

  const iconSizes = {
    sm: 12,
    md: 14,
    lg: 16,
  };

  switch (normalized) {
    case 'approved':
    case 'completed':
    case 'valid':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 ${sizeClasses[size]}`}
        >
          {showIcon && <CheckCircle2 size={iconSizes[size]} className="text-emerald-600 shrink-0" />}
          <span className="capitalize">{normalized === 'completed' ? 'Completed' : normalized === 'valid' ? 'Verified / Valid' : 'Approved'}</span>
        </span>
      );

    case 'pending':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-medium rounded-full bg-amber-50 text-amber-700 border border-amber-200 ${sizeClasses[size]}`}
        >
          {showIcon && <Clock size={iconSizes[size]} className="text-amber-600 shrink-0" />}
          <span>Pending Review</span>
        </span>
      );

    case 'partially_approved':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-medium rounded-full bg-sky-50 text-sky-700 border border-sky-200 ${sizeClasses[size]}`}
        >
          {showIcon && <Clock size={iconSizes[size]} className="text-sky-600 shrink-0" />}
          <span>In Progress</span>
        </span>
      );

    case 'rejected':
    case 'revoked':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-medium rounded-full bg-rose-50 text-rose-700 border border-rose-200 ${sizeClasses[size]}`}
        >
          {showIcon && <XCircle size={iconSizes[size]} className="text-rose-600 shrink-0" />}
          <span className="capitalize">{normalized === 'revoked' ? 'Revoked' : 'Rejected'}</span>
        </span>
      );

    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-medium rounded-full bg-slate-100 text-slate-700 border border-slate-200 ${sizeClasses[size]}`}
        >
          {showIcon && <AlertCircle size={iconSizes[size]} className="text-slate-500 shrink-0" />}
          <span className="capitalize">{status}</span>
        </span>
      );
  }
};
