import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Eye, EyeOff, GraduationCap, LayoutDashboard, LogIn, Zap } from 'lucide-react';
import { loginUser } from '../utils/auth';

const DEMO = {
  student:   { email: 'student@demo.com',   password: 'demo123' },
  organizer: { email: 'organizer@demo.com', password: 'demo123' },
};

export default function Login({ addToast }) {
  const navigate = useNavigate();
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  function validate() {
    const e = {};
    if (!email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email';
    if (!password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function doLogin(loginEmail, loginPassword, loginRole) {
    setLoading(true);
    const result = await loginUser({ email: loginEmail, password: loginPassword, role: loginRole });
    setLoading(false);
    if (result.success) {
      addToast({ type: 'success', title: 'Welcome! 👋', message: `Logged in as ${result.user.name}` });
      navigate(loginRole === 'organizer' ? '/organizer' : '/events', { replace: true });
    } else {
      setErrors({ form: result.error });
    }
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    if (!validate()) return;
    await doLogin(email, password, role);
  }

  async function handleDemoLogin() {
    const demo = DEMO[role];
    setEmail(demo.email);
    setPassword(demo.password);
    setErrors({});
    await doLogin(demo.email, demo.password, role);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#05091B] via-[#0d1535] to-[#1a0a2e] flex items-center justify-center px-4 py-12">
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-2xl">
              <Calendar className="w-7 h-7 text-white" />
            </div>
            <div className="text-left">
              <p className="text-white font-bold text-xl leading-tight">CampusHub</p>
              <p className="text-gray-400 text-xs">Campus Event Portal</p>
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-white mt-6">Welcome back!</h1>
          <p className="text-gray-400 text-sm mt-1">Sign in to your account to continue</p>
        </div>

        {/* Card */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          {/* Role Tabs */}
          <div className="flex bg-white/5 rounded-2xl p-1 mb-5 gap-1">
            {[
              { id: 'student',   label: 'Student',   icon: GraduationCap },
              { id: 'organizer', label: 'Organizer', icon: LayoutDashboard },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => { setRole(id); setErrors({}); setEmail(''); setPassword(''); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  role === id
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          {/* ── Demo Quick Login ── */}
          <div className="mb-5 p-3.5 rounded-2xl border border-white/10 bg-white/5">
            <p className="text-xs text-gray-400 mb-2.5 font-semibold uppercase tracking-wide">
              ⚡ Quick Demo Login
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs text-gray-300 mb-3">
              <div className="bg-white/5 rounded-xl px-3 py-2">
                <p className="text-gray-400">Email</p>
                <p className="font-mono text-white text-[11px] truncate">{DEMO[role].email}</p>
              </div>
              <div className="bg-white/5 rounded-xl px-3 py-2">
                <p className="text-gray-400">Password</p>
                <p className="font-mono text-white">{DEMO[role].password}</p>
              </div>
            </div>
            <button
              onClick={handleDemoLogin}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white text-sm font-bold transition-all shadow-lg disabled:opacity-60"
            >
              <Zap className="w-4 h-4" />
              {loading ? 'Logging in...' : `Demo ${role === 'student' ? 'Student' : 'Organizer'} Login`}
            </button>
          </div>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-xs text-gray-500">or login with your account</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Form error */}
          {errors.form && (
            <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-1.5">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: '', form: '' })); }}
                placeholder={role === 'organizer' ? 'organizer@college.edu' : 'student@college.edu'}
                className={`w-full bg-white/5 border ${errors.email ? 'border-red-500' : 'border-white/10'} text-white placeholder-gray-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all`}
              />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: '', form: '' })); }}
                  placeholder="Enter your password"
                  className={`w-full bg-white/5 border ${errors.password ? 'border-red-500' : 'border-white/10'} text-white placeholder-gray-500 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all`}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {loading
                ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <LogIn className="w-4 h-4" />
              }
              {loading ? 'Signing in...' : `Sign in as ${role === 'student' ? 'Student' : 'Organizer'}`}
            </button>
          </form>

          {/* Register link */}
          <p className="text-center text-sm text-gray-400 mt-6">
            Don't have an account?{' '}
            <Link to={`/register?role=${role}`} className="text-purple-400 hover:text-purple-300 font-semibold transition-colors">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
