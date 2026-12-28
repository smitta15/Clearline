import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { verifyCertificateById, VerificationResult } from '../lib/verification';
import { formatDate } from '../utils/formatDate';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  BookOpen,
  Home,
  Trophy,
  Wallet,
  ArrowLeft,
} from 'lucide-react';

export const VerificationPage: React.FC = () => {
  const { certificateId } = useParams<{ certificateId?: string }>();
  const navigate = useNavigate();

  const [searchId, setSearchId] = useState<string>(certificateId || '');
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const performVerification = async (idToVerify: string) => {
    setLoading(true);
    try {
      const res = await verifyCertificateById(idToVerify);
      setResult(res);
    } catch (err: any) {
      setResult({
        status: 'error',
        message: err.message || 'Verification service error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (certificateId) {
      setSearchId(certificateId);
      performVerification(certificateId);
    } else {
      setResult(null);
      setLoading(false);
    }
  }, [certificateId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchId.trim()) {
      navigate(`/verify/${searchId.trim().toUpperCase()}`);
    }
  };

  const certificate = result?.certificate;
  const student = certificate?.student;
  const items = certificate?.request?.items || [];

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 sm:px-6 space-y-8">
      {/* Header Branding */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 bg-emerald-900 text-amber-400 rounded-2xl shadow-md font-serif font-black text-xl mb-1">
          C
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-serif text-slate-900">
          Public Certificate Verification Portal
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Public certificate verification
        </p>
      </div>

      {/* Verification Lookup Input */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-2"
      >
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            maxLength={20}
            autoCapitalize="characters"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            placeholder="Enter certificate ID (NDC-YYYY-XXXXXX)"
            className="w-full text-xs sm:text-sm pl-10 pr-3 py-2 border-none focus:outline-none focus:ring-0 uppercase font-mono font-bold text-slate-900"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 bg-emerald-900 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold shadow transition-colors flex items-center gap-1.5 shrink-0"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Verify</span>
        </button>
      </form>

      {/* Verification Result Card */}
      {loading ? (
        <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-3 animate-pulse">
          <div className="w-12 h-12 bg-slate-200 rounded-full mx-auto" />
          <div className="h-5 bg-slate-200 rounded w-48 mx-auto" />
          <div className="h-4 bg-slate-200 rounded w-64 mx-auto" />
        </div>
      ) : !result ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">Enter a certificate ID above to check its current status.</div>
      ) : result?.status === 'valid' && certificate ? (
        /* VALID CERTIFICATE */
        <div className="bg-white rounded-3xl border-2 border-emerald-500/40 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          {/* Status Header */}
          <div className="bg-emerald-600 px-6 py-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-white/20 rounded-lg">
                <CheckCircle2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-xs uppercase tracking-widest text-emerald-100 font-bold block">
                  Record Verification
                </span>
                <span className="text-lg font-bold">AUTHENTIC & VALID</span>
              </div>
            </div>
            <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-mono font-bold">
              STATUS: VALID
            </span>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Certificate ID Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-emerald-50/60 border border-emerald-200/80 p-4 rounded-2xl">
              <div>
                <span className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider block">
                  Official Certificate Identifier
                </span>
                <span className="text-lg font-mono font-bold text-emerald-950">
                  {certificate.certificate_id}
                </span>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider block">
                  Issue Date
                </span>
                <span className="text-xs font-semibold text-slate-700">
                  {formatDate(certificate.issued_at)}
                </span>
              </div>
            </div>

            {/* Student Details */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Holder Credentials
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div>
                  <span className="text-slate-500 block text-xs">Student Full Name</span>
                  <strong className="text-slate-900 font-semibold">{student?.full_name}</strong>
                </div>
              </div>
            </div>

            {/* Department Approvals Breakdown */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Department Clearances (All 4 Confirmed)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {[
                  { name: 'Central Library', key: 'library', icon: BookOpen },
                  { name: 'Hostel & Mess', key: 'hostel', icon: Home },
                  { name: 'Sports & Games', key: 'sports', icon: Trophy },
                  { name: 'Finance & Accounts', key: 'accounts', icon: Wallet },
                ].map((dept) => {
                  const item = items.find((i) => i.department === dept.key);
                  const Icon = dept.icon;
                  return (
                    <div
                      key={dept.key}
                      className="p-3 bg-white border border-emerald-200/80 rounded-xl flex items-center justify-between shadow-xs"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-emerald-600" />
                        <span className="font-semibold text-slate-800">{dept.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>VERIFIED</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action buttons */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
              <Link
                to="/"
                className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Portal
              </Link>
            </div>
          </div>
        </div>
      ) : result?.status === 'revoked' ? (
        /* REVOKED CERTIFICATE */
        <div className="bg-white rounded-3xl border-2 border-amber-500/40 shadow-xl p-8 text-center space-y-4">
          <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-amber-800">Certificate Has Been Revoked</h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
            {result.message} This credential is no longer valid. Contact the issuing organization for help.
          </p>
        </div>
      ) : (
        /* NOT FOUND CERTIFICATE */
        <div className="bg-white rounded-3xl border-2 border-rose-500/40 shadow-xl p-8 text-center space-y-4">
          <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
            <XCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-rose-800">Certificate Not Found</h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
            {result?.message || 'No record matches this certificate ID.'}
          </p>
          <div className="text-xs text-slate-400">
            Check that you entered the complete certificate ID, including its year.
          </div>
        </div>
      )}
    </div>
  );
};
