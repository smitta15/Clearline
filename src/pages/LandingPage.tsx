import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  ShieldCheck,
  CheckCircle2,
  BookOpen,
  Home,
  Trophy,
  Wallet,
  ArrowRight,
  Sparkles,
  QrCode,
  Users,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const LandingPage: React.FC = () => {
  const { user } = useAuth();

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'student') return '/student/dashboard';
    if (user.role === 'department_staff') return '/department/dashboard';
    return '/admin/dashboard';
  };

  return (
    <div className="space-y-16 py-8 md:py-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-emerald-950 via-slate-900 to-teal-950 text-white p-8 md:p-16 border border-emerald-900/50 shadow-2xl">
        <div className="absolute -right-24 -top-24 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-24 -bottom-24 w-96 h-96 bg-teal-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-900/70 border border-emerald-700/50 text-amber-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>One clear process for every department</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold font-serif tracking-tight leading-tight text-white">
            Digital No-Dues & Clearance
          </h1>

          <p className="text-xl sm:text-2xl text-emerald-200 font-medium font-sans">
            "One request. Four departments. Zero queues."
          </p>

          <p className="max-w-2xl mx-auto text-slate-300 text-sm sm:text-base leading-relaxed">
            Digitize student graduation clearance with real-time departmental approvals across Library, Hostel, Sports, and Accounts, backed by digitally verifiable No-Dues certificates.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              to={getDashboardLink()}
              className="px-6 py-3.5 text-sm font-bold text-emerald-950 bg-amber-400 hover:bg-amber-300 rounded-xl shadow-lg hover:shadow-amber-400/20 transition-all flex items-center gap-2 group"
            >
              <span>{user ? 'Enter Your Dashboard' : 'Login to Student / Staff Portal'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              to="/verify"
              className="px-6 py-3.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl backdrop-blur transition-all flex items-center gap-2"
            >
              <QrCode className="w-4 h-4 text-amber-300" />
              <span>Verify a certificate</span>
            </Link>
          </div>

          {/* Institutional clearance status pill workflow preview */}
          <div className="pt-8 max-w-3xl mx-auto">
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl backdrop-blur grid grid-cols-2 sm:grid-cols-4 gap-3 text-left text-xs">
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <span className="font-bold text-white block">1. Library</span>
                  <span className="text-[11px] text-emerald-400">Online Books Clearance</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex items-center gap-2.5">
                <Home className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="font-bold text-white block">2. Hostel</span>
                  <span className="text-[11px] text-emerald-400">Inventory & Keys</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex items-center gap-2.5">
                <Trophy className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <span className="font-bold text-white block">3. Sports</span>
                  <span className="text-[11px] text-emerald-400">Kit Return Verified</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex items-center gap-2.5">
                <Wallet className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="font-bold text-white block">4. Accounts</span>
                  <span className="text-[11px] text-emerald-400">Dues & Caution Money</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">Clearance Lifecycle</span>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-slate-900">How It Works</h2>
          <p className="text-sm text-slate-500">
            A frictionless, single-click clearance protocol replacing paper forms and endless campus queues.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              title: 'Submit Request',
              desc: 'Student authenticates with Student ID and submits a single unified clearance request.',
              icon: FileText,
              color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
            },
            {
              step: '02',
              title: 'Departments Review',
              desc: 'Library, Hostel, Sports, and Accounts officers review student records independently in parallel.',
              icon: Users,
              color: 'text-amber-600 bg-amber-50 border-amber-200',
            },
            {
              step: '03',
              title: 'Track Progress',
              desc: 'Real-time timeline displays approval status, reviewer signatures, and clear reasons for any rejection.',
              icon: Clock,
              color: 'text-amber-600 bg-amber-50 border-amber-200',
            },
            {
              step: '04',
              title: 'Get Digital Certificate',
              desc: 'Once all 4 departments approve, a No-Dues Certificate with a verification QR code is issued.',
              icon: ShieldCheck,
              color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow relative space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-xl border ${item.color}`}>
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="font-mono font-bold text-2xl text-slate-200">{item.step}</span>
              </div>
              <h3 className="font-bold text-slate-900 text-base">{item.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Departments Section */}
      <section className="space-y-8 bg-slate-50/70 p-8 rounded-3xl border border-slate-200/80">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">Departmental Scope</span>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-slate-900">Participating Departments</h2>
          <p className="text-sm text-slate-500">
            Dedicated dashboards empower departmental staff to process clearances securely.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: 'Central Library',
              icon: BookOpen,
              role: 'Book returns, fine settlements, digital journal access',
              color: 'border-emerald-300 bg-emerald-50 text-emerald-700',
            },
            {
              title: 'Hostel & Mess',
              icon: Home,
              role: 'Room inventory, room keys surrender, mess account closure',
              color: 'border-amber-300 bg-amber-50 text-amber-700',
            },
            {
              title: 'Sports & Games',
              icon: Trophy,
              role: 'Athletic equipment, gym locker clearance, kit returns',
              color: 'border-emerald-300 bg-emerald-50 text-emerald-700',
            },
            {
              title: 'Finance & Accounts',
              icon: Wallet,
              role: 'Tuition balances, examination fees, caution deposit release',
              color: 'border-amber-300 bg-amber-50 text-amber-700',
            },
          ].map((d) => (
            <div key={d.title} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${d.color}`}>
                <d.icon className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-900 text-sm">{d.title}</h4>
              <p className="text-xs text-slate-500 leading-relaxed">{d.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-white p-8 md:p-12 rounded-3xl border border-slate-200 shadow-sm">
        <div className="space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            Measurable Institutional Value
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-slate-900">
            A clearer way to manage student clearance
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Bring student requests and department decisions into one secure, trackable workflow.
          </p>

          <div className="space-y-3 pt-2">
            {[
              { title: 'Zero Physical Queues', desc: 'Students can request clearance from anywhere on campus or at home.' },
              { title: 'Real-Time Tracking & Push Updates', desc: 'Instant status changes for every department without walking to administrative offices.' },
              { title: 'Transparent Approvals & Reasons', desc: 'Clear rejection reasons give actionable instructions to resolve dues immediately.' },
              { title: 'QR Certificate Verification', desc: 'External reviewers can check certificate status using its unique ID.' },
            ].map((b) => (
              <div key={b.title} className="flex items-start gap-3 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 font-semibold">{b.title}: </strong>
                  <span className="text-slate-500">{b.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-900 to-emerald-950 p-8 rounded-2xl text-white space-y-6 shadow-xl border border-emerald-900/40">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              A connected workflow
            </span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[11px] font-semibold border border-emerald-500/30">
              Built for real records
            </span>
          </div>

          <div className="space-y-3 text-xs text-slate-300">
            <p>
              Students can follow each review, while staff see requests for their department. Certificates can be checked through a public verification page.
            </p>
          </div>

          <Link
            to="/login"
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs text-center transition-colors flex items-center justify-center gap-2"
          >
              <span>Sign in to your workspace</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};
