import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Calendar, Eye, EyeOff, GraduationCap, UserPlus, ShieldAlert, ArrowLeft, Sun, Moon } from 'lucide-react';
import { registerUser } from '../utils/auth';

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'PG 1st Year', 'PG 2nd Year'];
const DEPTS = [
  'Computer Science & Engineering', 'Information Technology', 'Electronics & Communication',
  'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering',
  'Chemical Engineering', 'Biotechnology', 'MBA', 'MCA', 'Other',
];

export default function Register({ addToast, onThemeToggle, theme }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedRole = searchParams.get('role');
  const isOrganizerAttempt = requestedRole === 'organizer';

  // Account creation is strictly for students
  const role = 'student';

  const [form, setForm] = useState({
    name: '', email: '', password: '', confirm: '',
    studentId: '', department: 'Computer Science & Engineering', year: '1st Year',
  });
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function set(field, val) {
    setForm((f) => ({ ...f, [field]: val }));
    setErrors((e) => ({ ...e, [field]: '', form: '' }));
  }

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email address';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.confirm !== form.password) e.confirm = 'Passwords do not match';
    if (!form.studentId.trim()) e.studentId = 'Student ID is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));

    const result = await registerUser({
      name: form.name,
      email: form.email,
      password: form.password,
      role: 'student',
      studentId: form.studentId,
      department: form.department,
      year: form.year,
    });

    if (!result.success) {
      setLoading(false);
      setErrors({ form: result.error });
      return;
    }

    setLoading(false);
    addToast({ type: 'success', title: 'Account Created! 🎉', message: `Welcome to CampusHub, ${result.user.name}!` });
    navigate('/events', { replace: true });
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-[#050816] flex flex-col justify-between p-4 sm:p-6 md:p-8 font-sans transition-colors duration-200">
      
      {/* Top Header */}
      <header className="w-full max-w-md mx-auto flex items-center justify-between py-2 px-1 mb-4 shrink-0">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-md">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-gray-900 dark:text-white font-bold text-base leading-tight">
              Campus<span className="text-purple-600 dark:text-purple-400">Hub</span>
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-[11px] leading-none">Campus Event Portal</p>
          </div>
        </Link>

        {onThemeToggle && (
          <button
            onClick={onThemeToggle}
            className="p-2.5 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#111633] text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#161C40] transition-colors shadow-sm"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4.5 h-4.5 text-yellow-400" />
            ) : (
              <Moon className="w-4.5 h-4.5 text-purple-600" />
            )}
          </button>
        )}
      </header>

      <div className="relative w-full max-w-md mx-auto my-auto">
        {/* Organizer restriction warning banner if arrived via organizer link */}
        {isOrganizerAttempt && (
          <div className="mb-5 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-300 text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-700 dark:text-amber-400 text-sm">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Organizer Accounts Restricted</span>
            </div>
            <p>
              Organizer accounts are issued directly by college administration. Account creation here is for Students only.
            </p>
            <div className="pt-1">
              <Link to="/login?role=organizer" className="inline-flex items-center gap-1.5 font-bold text-purple-600 dark:text-white underline hover:opacity-80">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Organizer Login
              </Link>
            </div>
          </div>
        )}

        {/* Card */}
        <div className="bg-white dark:bg-[#0B0F28] border border-gray-200 dark:border-white/10 rounded-3xl p-8 shadow-2xl transition-colors duration-200">
          
          {/* Header text */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create Student Account</h1>
            <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">Join thousands of students discovering campus events</p>
          </div>

          {/* Role Indicator Pill */}
          <div className="flex items-center justify-center gap-2 bg-purple-100 dark:bg-purple-600/20 border border-purple-200 dark:border-purple-500/30 text-purple-700 dark:text-purple-300 rounded-2xl py-2 px-4 text-xs font-bold mb-6">
            <GraduationCap className="w-4 h-4" />
            <span>Student Registration</span>
          </div>

          {/* Form error */}
          {errors.form && (
            <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-600 dark:text-red-400 text-sm">
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Full Name */}
            <AuthField label="Full Name" error={errors.name}>
              <input
                className={authInputCls(errors.name)}
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder="e.g. Krishna Kumar"
              />
            </AuthField>

            {/* Email */}
            <AuthField label="Email Address" error={errors.email}>
              <input
                type="email"
                className={authInputCls(errors.email)}
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                placeholder="you@college.edu"
              />
            </AuthField>

            {/* Student ID */}
            <AuthField label="Student ID" error={errors.studentId}>
              <input
                className={authInputCls(errors.studentId)}
                value={form.studentId}
                onChange={(e) => set('studentId', e.target.value)}
                placeholder="e.g. CH2026ST1027"
              />
            </AuthField>

            {/* Department + Year */}
            <div className="grid grid-cols-2 gap-3">
              <AuthField label="Department" error={errors.department}>
                <select className={authInputCls()} value={form.department} onChange={(e) => set('department', e.target.value)}>
                  {DEPTS.map((d) => <option key={d} className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">{d}</option>)}
                </select>
              </AuthField>
              <AuthField label="Year">
                <select className={authInputCls()} value={form.year} onChange={(e) => set('year', e.target.value)}>
                  {YEARS.map((y) => <option key={y} className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">{y}</option>)}
                </select>
              </AuthField>
            </div>

            {/* Password */}
            <AuthField label="Password" error={errors.password}>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  className={authInputCls(errors.password) + ' pr-12'}
                  value={form.password}
                  onChange={(e) => set('password', e.target.value)}
                  placeholder="Min. 6 characters"
                />
                <button type="button" onClick={() => setShowPw((p) => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 dark:hover:text-white">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </AuthField>

            {/* Confirm Password */}
            <AuthField label="Confirm Password" error={errors.confirm}>
              <div className="relative">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  className={authInputCls(errors.confirm) + ' pr-12'}
                  value={form.confirm}
                  onChange={(e) => set('confirm', e.target.value)}
                  placeholder="Re-enter password"
                />
                <button type="button" onClick={() => setShowConfirm((p) => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 dark:hover:text-white">
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </AuthField>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <UserPlus className="w-4 h-4" />
              )}
              {loading ? 'Creating account...' : 'Create Student Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-purple-600 dark:text-purple-400 hover:underline font-semibold transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <footer className="w-full max-w-md mx-auto py-2 text-center text-xs text-gray-400 dark:text-gray-600 shrink-0">
        © {new Date().getFullYear()} CampusHub Portal. All rights reserved.
      </footer>
    </div>
  );
}

function authInputCls(error) {
  return `w-full bg-white dark:bg-[#111633] border ${error ? 'border-red-500' : 'border-gray-300 dark:border-white/10'} text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all shadow-sm`;
}

function AuthField({ label, error, children }) {
  return (
    <div>
      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">{label}</label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}
