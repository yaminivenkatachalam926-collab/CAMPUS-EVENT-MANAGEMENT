import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Megaphone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Zap,
} from 'lucide-react';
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
    <div className="min-h-screen bg-[#050816] flex items-center justify-center p-4 sm:p-6 md:p-8 font-sans">
      {/* Outer Card */}
      <div className="w-full max-w-5xl rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-2xl border border-white/10 bg-[#0B0F28]">
        
        {/* Left Hero Panel (Purple Section) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#7C3AED] via-[#6D28D9] to-[#4C1D95] relative p-8 md:p-10 flex flex-col justify-between overflow-hidden min-h-[380px] lg:min-h-[580px]">
          {/* Decorative background blur shapes */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-900/40 rounded-full blur-3xl pointer-events-none" />

          {/* Top Pill Badge */}
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs font-bold tracking-wider uppercase mb-8 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-purple-200" />
              <span>CAMPUSHUB PORTAL</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight mb-4 tracking-tight">
              One portal.<br />
              Two experiences.
            </h1>
            <p className="text-purple-100/90 text-sm leading-relaxed max-w-sm">
              Students discover and register. Organizers publish and verify. Sign in with the right account to see your workspace.
            </p>
          </div>

          {/* Bottom Bullet Features (Dynamic based on role) */}
          <div className="relative z-10 mt-8 space-y-3.5 pt-6 border-t border-white/15">
            {role === 'student' ? (
              <>
                <FeatureItem text="Browse campus events by category" />
                <FeatureItem text="One-tap registration with QR tickets" />
                <FeatureItem text="Track all your passes in one place" />
              </>
            ) : (
              <>
                <FeatureItem text="Create & manage college events" />
                <FeatureItem text="Live camera QR scanner for check-ins" />
                <FeatureItem text="Track real-time attendance & analytics" />
              </>
            )}
          </div>
        </div>

        {/* Right Form Panel (Dark Section) */}
        <div className="lg:col-span-7 p-8 md:p-10 flex flex-col justify-center bg-[#090C1E] relative">
          
          {/* Header */}
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Sign in to CampusHub
            </h2>
            <p className="text-gray-400 text-sm mt-1">
              Choose how you want to log in.
            </p>
          </div>

          {/* Role Selection Cards (Side-by-Side) */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {/* Student Card */}
            <button
              type="button"
              onClick={() => { setRole('student'); setErrors({}); setEmail(''); setPassword(''); }}
              className={`p-4 rounded-2xl text-left transition-all duration-200 border relative ${
                role === 'student'
                  ? 'bg-[#6D28D9] text-white border-purple-400/50 shadow-lg shadow-purple-950/60 ring-2 ring-purple-500/30'
                  : 'bg-[#111633] text-gray-400 border-white/5 hover:border-purple-500/30 hover:bg-[#161C40] hover:text-gray-200'
              }`}
            >
              <GraduationCap className={`w-6 h-6 mb-2 ${role === 'student' ? 'text-white' : 'text-purple-400'}`} />
              <p className="font-bold text-base leading-tight text-white mb-1">Student</p>
              <p className={`text-xs leading-snug ${role === 'student' ? 'text-purple-100' : 'text-gray-400'}`}>
                Discover events & grab tickets
              </p>
            </button>

            {/* Organizer Card */}
            <button
              type="button"
              onClick={() => { setRole('organizer'); setErrors({}); setEmail(''); setPassword(''); }}
              className={`p-4 rounded-2xl text-left transition-all duration-200 border relative ${
                role === 'organizer'
                  ? 'bg-[#6D28D9] text-white border-purple-400/50 shadow-lg shadow-purple-950/60 ring-2 ring-purple-500/30'
                  : 'bg-[#111633] text-gray-400 border-white/5 hover:border-purple-500/30 hover:bg-[#161C40] hover:text-gray-200'
              }`}
            >
              <Megaphone className={`w-6 h-6 mb-2 ${role === 'organizer' ? 'text-white' : 'text-purple-400'}`} />
              <p className="font-bold text-base leading-tight text-white mb-1">Organizer</p>
              <p className={`text-xs leading-snug ${role === 'organizer' ? 'text-purple-100' : 'text-gray-400'}`}>
                Run events end-to-end
              </p>
            </button>
          </div>

          {/* Quick Demo Login Banner */}
          <div className="mb-6 p-3.5 rounded-2xl border border-white/10 bg-[#111633]/80 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-yellow-400" /> Quick Demo Credential
              </p>
              <p className="text-xs text-gray-300 font-mono truncate mt-0.5">
                {DEMO[role].email}
              </p>
            </div>
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading}
              className="shrink-0 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-600 hover:to-amber-600 text-black text-xs font-bold transition-all shadow-md active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Logging in...' : `Demo ${role === 'student' ? 'Student' : 'Organizer'} Login`}
            </button>
          </div>

          {/* Form error message */}
          {errors.form && (
            <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
              {errors.form}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* EMAIL Field */}
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                EMAIL
              </label>
              <div className="relative rounded-xl overflow-hidden bg-[#111633] border border-white/10 focus-within:border-purple-500 focus-within:ring-1 focus-within:ring-purple-500 transition-all">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: '', form: '' })); }}
                  placeholder="you@college.edu"
                  className="w-full bg-transparent text-white placeholder-gray-500 text-sm py-3.5 pl-11 pr-4 focus:outline-none"
                />
              </div>
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
            </div>

            {/* PASSWORD Field */}
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                PASSWORD
              </label>
              <div className="relative rounded-xl overflow-hidden bg-[#111633] border border-white/10 focus-within:border-purple-500 focus-within:ring-1 focus-within:ring-purple-500 transition-all">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: '', form: '' })); }}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-white placeholder-gray-500 text-sm py-3.5 pl-11 pr-10 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] active:bg-[#5B21B6] text-white font-bold text-base shadow-lg shadow-purple-900/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign in as {role === 'student' ? 'Student' : 'Organizer'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer account link */}
          <div className="text-center text-sm text-gray-400 mt-6">
            {role === 'student' ? (
              <p>
                New to CampusHub?{' '}
                <Link to="/register?role=student" className="text-purple-400 hover:text-purple-300 font-semibold transition-colors">
                  Create an account
                </Link>
              </p>
            ) : (
              <p className="text-xs text-gray-400">
                🔒 Organizer accounts are managed by campus administration.
              </p>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}

function FeatureItem({ text }) {
  return (
    <div className="flex items-center gap-3 text-purple-100 text-sm font-medium">
      <div className="w-6 h-6 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/20">
        <ShieldCheck className="w-3.5 h-3.5 text-purple-200" />
      </div>
      <span>{text}</span>
    </div>
  );
}
