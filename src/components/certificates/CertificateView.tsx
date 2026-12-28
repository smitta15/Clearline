import React, { useEffect, useState } from 'react';
import { Certificate, ClearanceRequest } from '../../types/database';
import { Download, Printer, ExternalLink, ShieldCheck, CheckCircle2, Copy, Check } from 'lucide-react';
import { generateCertificatePdf, generateQrCodeDataUrl } from '../../lib/certificate';
import { formatDate } from '../../utils/formatDate';
import { Link } from 'react-router-dom';

interface CertificateViewProps {
  certificate: Certificate;
  request?: ClearanceRequest | null;
}

export const CertificateView: React.FC<CertificateViewProps> = ({ certificate, request }) => {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [downloading, setDownloading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const student = certificate.student || request?.student;
  const items = request?.items || [];
  const verificationFullUrl = `${window.location.origin}/verify/${certificate.certificate_id}`;

  useEffect(() => {
    generateQrCodeDataUrl(verificationFullUrl).then(setQrCodeUrl);
  }, [verificationFullUrl]);

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      const doc = await generateCertificatePdf({ certificate, request });
      doc.save(`Clearline_${certificate.certificate_id}.pdf`);
    } catch (err) {
      console.error('Failed to generate PDF', err);
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const copyCertId = () => {
    navigator.clipboard.writeText(certificate.certificate_id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm no-print">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Clearance Status
            </span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-900">Certificate Verified & Issued</span>
              <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-medium">
                VALID
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={copyCertId}
            className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied ID' : certificate.certificate_id}</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>

          <button
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 rounded-xl shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {downloading ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating PDF...
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </>
            )}
          </button>

          <Link
            to={`/verify/${certificate.certificate_id}`}
            className="px-3.5 py-2 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-xl transition-colors flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Public Verify</span>
          </Link>
        </div>
      </div>

      {/* Visual Certificate Card */}
      <div className="bg-white rounded-3xl border-2 border-emerald-950/20 p-6 md:p-12 shadow-xl relative overflow-hidden print:p-0 print:border-none print:shadow-none">
        {/* Decorative inner frame */}
        <div className="border border-amber-600/30 rounded-2xl p-6 md:p-10 relative bg-gradient-to-b from-slate-50/50 to-white">
          {/* Header */}
          <div className="text-center space-y-2 pb-6 border-b border-slate-200">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-950 text-amber-400 rounded-2xl shadow-md mb-2 font-serif font-black text-2xl">
              C
            </div>
            <h1 className="text-xl md:text-2xl font-serif font-bold text-emerald-950 tracking-tight">
              CLEARLINE
            </h1>
            <p className="text-xs md:text-sm text-slate-500 font-medium">
              DIGITAL CLEARANCE & VERIFICATION
            </p>
            <p className="text-xs font-semibold text-emerald-900 uppercase tracking-widest pt-1">
              Student account details
            </p>
          </div>

          {/* Certificate Title */}
          <div className="text-center my-8">
            <span className="inline-block px-4 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full text-xs font-mono font-bold text-emerald-950 mb-3">
              CERTIFICATE ID: {certificate.certificate_id}
            </span>
            <h2 className="text-2xl md:text-3xl font-serif font-extrabold text-slate-900 uppercase tracking-wide">
              Official No-Dues Certificate
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Issued on: {formatDate(certificate.issued_at)}
            </p>
          </div>

          {/* Certification Text */}
          <div className="text-center max-w-2xl mx-auto text-sm md:text-base text-slate-700 leading-relaxed font-serif italic mb-8">
            This is to officially certify that the student detailed below has fulfilled all academic, residential, athletic, and financial obligations with <strong className="text-emerald-950 not-italic font-bold">NIL OUTSTANDING DUES</strong> across all university departments.
          </div>

          {/* Student Information Box */}
          <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-5 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs md:text-sm">
              <div className="space-y-2">
                <div className="flex">
                  <span className="w-32 text-slate-500 font-medium">Student Name:</span>
                  <span className="font-bold text-slate-900">{student?.full_name || '—'}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-500 font-medium">Student ID / Roll:</span>
                  <span className="font-mono font-bold text-emerald-900">{student?.student_id || '—'}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-500 font-medium">Degree / Course:</span>
                  <span className="text-slate-800">{student?.course || '—'}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex">
                  <span className="w-32 text-slate-500 font-medium">Branch:</span>
                  <span className="text-slate-800">{student?.branch || '—'}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-500 font-medium">Academic Year:</span>
                  <span className="text-slate-800">{student?.year || '—'}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-500 font-medium">Status:</span>
                  <span className="font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> 100% Cleared
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Department Clearance Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 mb-8">
            <table className="w-full text-left text-xs">
              <thead className="bg-emerald-950 text-white font-semibold">
                <tr>
                  <th className="p-3">Department</th>
                  <th className="p-3">Clearance Status</th>
                  <th className="p-3">Digital Verification Record</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {[
                  { name: 'Central Library', key: 'library' },
                  { name: 'Hostel & Mess Administration', key: 'hostel' },
                  { name: 'Department of Physical Education & Sports', key: 'sports' },
                  { name: 'Finance & Accounts Branch', key: 'accounts' },
                ].map((dept) => {
                  const item = items.find((i) => i.department === dept.key);
                  return (
                    <tr key={dept.key} className="hover:bg-slate-50">
                      <td className="p-3 font-medium text-slate-900">{dept.name}</td>
                      <td className="p-3 font-semibold text-emerald-700">✓ APPROVED (NIL DUES)</td>
                      <td className="p-3 font-mono text-slate-700 font-bold">
                        {item?.verification_id || '—'}
                      </td>
                      <td className="p-3 text-slate-500">
                        {formatDate(item?.reviewed_at || certificate.issued_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* QR Code & Verification Block */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-4 border-t border-slate-200">
            <div className="flex items-center gap-4">
              {qrCodeUrl ? (
                <img
                  src={qrCodeUrl}
                  alt="Certificate QR Code"
                  className="w-24 h-24 rounded-lg border border-slate-200 shadow-sm p-1 bg-white"
                />
              ) : (
                <div className="w-24 h-24 bg-slate-100 rounded-lg animate-pulse" />
              )}
              <div className="space-y-1 text-xs">
                <span className="font-bold text-slate-900 block">Digital Verification QR</span>
                <p className="text-slate-500 max-w-xs leading-relaxed">
                  Scan to verify this certificate on the public portal or visit:
                </p>
                <code className="text-[11px] text-emerald-900 font-mono block break-all">
                  {verificationFullUrl}
                </code>
              </div>
            </div>

            <div className="text-right space-y-8 min-w-[200px]">
              <div className="border-b border-slate-400 pb-1 inline-block w-48 text-center">
                <span className="font-serif italic text-emerald-900 text-sm font-semibold">
                  Digitally Authenticated
                </span>
              </div>
              <div className="text-xs text-slate-600 text-center">
                <p className="font-bold text-slate-800">Registrar / Controller of Examinations</p>
                <p className="text-slate-400">Clearline</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
