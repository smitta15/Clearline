import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 py-10 border-t border-slate-800 text-xs no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Col 1 */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-800 text-white flex items-center justify-center font-bold text-sm">
                C
              </div>
              <span className="font-bold text-white text-sm">
                Clearline — Digital Clearance
              </span>
            </div>
            <p className="text-slate-400 max-w-md leading-relaxed">
              A simple, transparent way to request, review, and verify student clearance across departments.
            </p>
            <div className="flex items-center gap-2 text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>QR linked certificate verification</span>
            </div>
          </div>

          {/* Col 2 */}
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">
              Clearance Portals
            </h4>
            <ul className="space-y-1.5 text-slate-400">
              <li>Central Library Wing</li>
              <li>Hostel & Mess Office</li>
              <li>Department of Sports</li>
              <li>Finance & Accounts Branch</li>
            </ul>
          </div>

          {/* Col 3 */}
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">
              Verification & Security
            </h4>
            <ul className="space-y-1.5">
              <li>
                <Link to="/verify" className="hover:text-white transition-colors">
                  Public Certificate Verification
                </Link>
              </li>
              <li>PostgreSQL RLS Protected</li>
              <li>Automated Audit Trail</li>
              <li>Live status updates</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500">
          <p>© {new Date().getFullYear()} Clearline</p>
          <p>Digital clearance, made clear.</p>
        </div>
      </div>
    </footer>
  );
};
