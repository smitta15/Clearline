import React, { useEffect, useState } from 'react';
import { CheckCircle2, LoaderCircle, Save, UserRound } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { updateStudentProfile } from '../lib/api';
import { Profile } from '../types/database';

export const StudentProfile: React.FC = () => {
  const { user, refreshProfile } = useAuth();
  const [form, setForm] = useState({ full_name: '', student_id: '', phone: '', course: '', branch: '', year: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (user) setForm({ full_name: user.full_name, student_id: user.student_id || '', phone: user.phone || '', course: user.course || '', branch: user.branch || '', year: user.year || '' });
  }, [user]);
  const set = (key: keyof typeof form, value: string) => setForm(old => ({ ...old, [key]: value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setSaving(true); setError(''); setSaved(false);
    const result = await updateStudentProfile(user.id, form as Pick<Profile, 'full_name'|'student_id'|'phone'|'course'|'branch'|'year'>);
    if (result.error) setError(result.error);
    else { await refreshProfile(); setSaved(true); }
    setSaving(false);
  };
  if (!user) return null;
  const inputClass = 'mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10';
  return <div className="mx-auto max-w-3xl py-6 sm:py-10">
    <header className="mb-6 flex items-center gap-4"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-900 text-white"><UserRound /></div><div><p className="text-xs font-semibold uppercase tracking-widest text-emerald-800">Student account</p><h1 className="text-2xl font-bold text-slate-950">My profile</h1></div></header>
    <form onSubmit={submit} className="space-y-6 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8">
      <p className="text-sm leading-6 text-slate-500">Update your student and academic details. Your account email is managed by Supabase Auth.</p>
      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</div>}
      {saved && <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900"><CheckCircle2 className="h-4 w-4" />Profile saved.</div>}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">Full name<input className={inputClass} value={form.full_name} onChange={e=>set('full_name',e.target.value)} minLength={2} maxLength={120} required /></label>
        <label className="text-sm font-medium text-slate-700">Student ID<input className={inputClass} value={form.student_id} onChange={e=>set('student_id',e.target.value.toUpperCase())} pattern="[A-Z0-9-]{4,24}" required /></label>
        <label className="text-sm font-medium text-slate-700">Email<input className={`${inputClass} bg-slate-50 text-slate-500`} value={user.email} readOnly /></label>
        <label className="text-sm font-medium text-slate-700">Phone<input className={inputClass} type="tel" value={form.phone} onChange={e=>set('phone',e.target.value)} maxLength={30} /></label>
        <label className="text-sm font-medium text-slate-700">Course / degree<input className={inputClass} value={form.course} onChange={e=>set('course',e.target.value)} maxLength={120} required /></label>
        <label className="text-sm font-medium text-slate-700">Department / branch<input className={inputClass} value={form.branch} onChange={e=>set('branch',e.target.value)} maxLength={120} required /></label>
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">Academic year<input className={inputClass} value={form.year} onChange={e=>set('year',e.target.value)} maxLength={80} required /></label>
      </div>
      <div className="flex justify-end border-t border-stone-100 pt-5"><button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">{saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{saving ? 'Saving…' : 'Save profile'}</button></div>
    </form>
  </div>;
};
