import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import SafeImage from '../components/SafeImage';

export default function Signup() {
  const { signup, backendMode, authError } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!name.trim()) next.name = 'Full name is required.';
    else if (name.trim().length < 2) next.name = 'Name must be at least 2 characters.';
    if (!email.trim()) next.email = 'Email address is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Password is required.';
    else if (password.length < 6) next.password = 'Password must be at least 6 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || submitting) return;
    setSubmitting(true);
    const res = await signup({
      name: name.trim(),
      email: email.trim(),
      password,
    });
    setSubmitting(false);
    if (res.ok) navigate('/');
  };

  return (
    <div className="mx-auto my-6 max-w-4xl overflow-hidden rounded-xl border border-[#26303b] bg-[#161c22]">
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Photo Panel */}
        <div className="hero-banner relative hidden min-h-[480px] md:col-span-5 md:block">
          <SafeImage
            src="/images/fans-cheering.jpg"
            alt="Cricket fans cheering in the stands"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d1116]/90 via-[#0d1116]/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6">
            <p className="font-display text-lg font-bold text-white">Join the crowd.</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Predict every over, compete on the leaderboard, and discuss matches live with fellow fans.
            </p>
          </div>
        </div>

        {/* Form Panel */}
        <div className="p-7 sm:p-10 md:col-span-7">
          <h1 className="font-display text-2xl font-bold text-white">Create your account</h1>
          <p className="mt-1 text-sm text-[#9aa6b2]">
            {backendMode === 'live'
              ? 'Sign up free as a cricket fan.'
              : 'Preview mode — creates a local fan session.'}
          </p>

          {authError && (
            <div className="mt-4 flex items-center gap-2 rounded-md border border-[#dc2626]/40 bg-[#dc2626]/10 px-3.5 py-2.5 text-xs text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="signup-name" className="mb-1.5 block text-xs font-medium text-[#cbd5e1]">
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="h-10 w-full rounded-md border border-[#26303b] bg-[#101418] px-3.5 text-sm text-white placeholder-[#6b7785] outline-none focus:border-[#16a34a]"
              />
              {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="signup-email" className="mb-1.5 block text-xs font-medium text-[#cbd5e1]">
                Email
              </label>
              <input
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-10 w-full rounded-md border border-[#26303b] bg-[#101418] px-3.5 text-sm text-white placeholder-[#6b7785] outline-none focus:border-[#16a34a]"
              />
              {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="signup-password" className="mb-1.5 block text-xs font-medium text-[#cbd5e1]">
                Password
              </label>
              <input
                id="signup-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="h-10 w-full rounded-md border border-[#26303b] bg-[#101418] px-3.5 text-sm text-white placeholder-[#6b7785] outline-none focus:border-[#16a34a]"
              />
              {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 h-10 w-full rounded-md bg-[#16a34a] text-sm font-semibold text-white transition hover:bg-[#15803d] disabled:opacity-60"
            >
              {submitting ? 'Creating account…' : 'Sign up'}
            </button>
          </form>

          <p className="mt-6 text-xs text-[#9aa6b2]">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-[#4ade80] hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
