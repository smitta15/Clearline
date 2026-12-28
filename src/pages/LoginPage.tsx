import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, LockKeyhole, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { isSupabaseConfigured } from '../lib/supabase';

export const LoginPage: React.FC = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [registerMode, setRegisterMode] = useState(false);
  const [form, setForm] = useState({ fullName: '', studentId: '', phone: '', course: '', branch: '', year: '' });
  const [notice, setNotice] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!identifier.trim() || !password) return setError('Enter your email and password.');
    setLoading(true);
    const result = await login(identifier.trim(), password);
    setLoading(false);
    if (!result.success || !result.profile) return setError(result.error || 'Unable to sign in.');
    const routes = { student: '/student/dashboard', department_staff: '/department/dashboard', admin: '/admin/dashboard' };
    navigate(routes[result.profile.role]);
  };

  const submitRegistration = async (event: React.FormEvent) => {
    event.preventDefault(); setError(''); setNotice(''); setLoading(true);
    const result = await register({ email: identifier, password, ...form });
    setLoading(false);
    if (result.error) { setError(result.error); return; }
    if (!result.profile) { setNotice('Registration received. Check your email to confirm your account, then sign in.'); setRegisterMode(false); return; }
    navigate('/student/dashboard');
  };

  return <div className="min-h-[75vh] grid place-items-center px-4 py-12">
    <section className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-7 shadow-[0_24px_70px_-42px_rgba(15,23,42,.35)] sm:p-9">
      <div className="mb-7 flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-950 text-xl font-bold text-white">C</div>
        <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-emerald-800">Clearline</p><p className="text-sm text-slate-500">Secure workspace access</p></div>
      </div>
      <h1 className="text-3xl font-semibold tracking-tight text-slate-950">{registerMode ? 'Create student account' : 'Welcome back'}</h1>
      <p className="mt-2 text-sm leading-6 text-slate-500">{registerMode ? 'Register your student details to start using Clearline.' : 'Sign in to manage clearance requests and department reviews.'}</p>
      {!isSupabaseConfigured && <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-5 text-amber-900">Connect a Supabase project to enable secure sign-in. Add the public project URL and anon key to your environment file.</div>}
      {error && <div role="alert" className="mt-5 flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</div>}
      {notice && <div role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">{notice}</div>}
      <form onSubmit={registerMode ? submitRegistration : submit} className="mt-6 grid gap-4 sm:grid-cols-2">
        {registerMode && <>
          <Field label="Full name" value={form.fullName} onChange={fullName=>setForm({...form,fullName})} required />
          <Field label="Student ID" value={form.studentId} onChange={studentId=>setForm({...form,studentId:studentId.toUpperCase()})} pattern="[A-Za-z0-9-]{4,24}" required />
          <Field label="Phone" value={form.phone} onChange={phone=>setForm({...form,phone})} type="tel" />
          <Field label="Course / degree" value={form.course} onChange={course=>setForm({...form,course})} required />
          <Field label="Department / branch" value={form.branch} onChange={branch=>setForm({...form,branch})} required />
          <Field label="Academic year" value={form.year} onChange={year=>setForm({...form,year})} required />
        </>}
        <label className="block text-sm font-medium text-slate-700 sm:col-span-2">Email address<input autoComplete="username" type="email" value={identifier} onChange={e=>setIdentifier(e.target.value)} required className="mt-2 w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm outline-none focus:border-emerald-700 focus:bg-white focus:ring-4 focus:ring-emerald-700/10" /></label>
        <label className="block text-sm font-medium text-slate-700 sm:col-span-2">Password<div className="relative mt-2"><LockKeyhole className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" /><input autoComplete={registerMode ? 'new-password' : 'current-password'} type="password" minLength={registerMode ? 10 : undefined} value={password} onChange={e=>setPassword(e.target.value)} required className="w-full rounded-xl border border-stone-300 bg-stone-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-700 focus:bg-white focus:ring-4 focus:ring-emerald-700/10" /></div></label>
        <button disabled={loading || !isSupabaseConfigured} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 font-semibold text-white shadow-lg transition hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-60 sm:col-span-2">{loading ? 'Please wait…' : registerMode ? 'Create student account' : 'Sign in'} {!loading && <ArrowRight className="h-4 w-4" />}</button>
      </form>
      <button type="button" onClick={()=>{setRegisterMode(!registerMode);setError('');setNotice('');}} className="mt-4 w-full text-center text-sm font-medium text-emerald-800 hover:underline">{registerMode ? 'Already registered? Sign in' : 'New student? Create an account'}</button>
      <div className="mt-6 flex items-center justify-center gap-2 border-t border-stone-100 pt-5 text-xs text-slate-500"><ShieldCheck className="h-4 w-4 text-emerald-700" /> Your session is managed securely by Supabase Auth.</div>
      <p className="mt-5 text-center text-sm text-slate-500"><Link className="font-medium text-emerald-800 hover:text-emerald-700" to="/">Return to Clearline</Link></p>
    </section>
  </div>;
};

function Field({ label, value, onChange, type = 'text', required = false, pattern }: { label: string; value: string; onChange: (value: string) => void; type?: string; required?: boolean; pattern?: string }) {
  return <label className="block text-sm font-medium text-slate-700">{label}<input type={type} value={value} onChange={event=>onChange(event.target.value)} required={required} pattern={pattern} className="mt-2 w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm outline-none focus:border-emerald-700 focus:bg-white focus:ring-4 focus:ring-emerald-700/10" /></label>;
}
