import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  Radio,
  LogIn,
  UserPlus,
  LogOut,
  ShieldCheck,
  Sparkles,
  FlaskConical,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Navbar({ onOpenSidebar }) {
  const { user, logoutDemo, simulatorRunning, matches, setSelectedMatchId, backendMode, wsStatus, lastSeq } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const liveCount = matches.filter((m) => m.status === 'live').length;
  const isLiveBackend = backendMode === 'live';

  const handleQuickMatch = (category) => {
    const found = matches.find((m) => m.category === category && m.status === 'live')
      || matches.find((m) => m.category === category);
    if (found) {
      setSelectedMatchId(found.id);
      navigate(`/match/${found.id}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#050811]/90 backdrop-blur-xl">
      {/* Honest Live Backend vs Demo Fallback indicator bar */}
      <div
        className={`flex items-center justify-between gap-2 border-b px-4 py-1 text-[11px] lg:px-6 ${
          isLiveBackend
            ? 'border-[#00e676]/25 bg-[#00e676]/[0.08] text-[#00ff87]'
            : 'border-amber-500/20 bg-amber-500/[0.06] text-amber-200/90'
        }`}
      >
        <div className="flex items-center gap-1.5 truncate">
          <FlaskConical className={`h-3.5 w-3.5 shrink-0 ${isLiveBackend ? 'text-[#00ff87]' : 'text-amber-400'}`} />
          <span className="truncate font-medium">
            {isLiveBackend
              ? `Live Backend Connected · Native WS (${wsStatus})${lastSeq ? ` · Seq #${lastSeq}` : ''}`
              : 'Demo Fallback — Backend offline; showing simulated local sample data'}
          </span>
        </div>
        <span className="hidden shrink-0 items-center gap-1 font-mono text-[10px] uppercase tracking-wider sm:flex">
          {simulatorRunning ? (
            <>
              <span className="live-dot scale-75" /> Simulator Active
            </>
          ) : isLiveBackend ? (
            'API Live'
          ) : (
            'Offline Fallback'
          )}
        </span>
      </div>

      {/* Main Header Row */}
      <div className="flex h-16 items-center justify-between gap-3 px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/80 text-slate-200 transition hover:border-[#00e676]/50 hover:text-[#00ff87] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Brand Logo (visible on mobile; desktop also shows inside sidebar) */}
          <Link to="/" className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#00ff87] to-[#00b259] text-[#050811] shadow-lg shadow-emerald-500/20">
              <Radio className="h-5 w-5 stroke-[2.5]" />
            </div>
            <div className="leading-tight">
              <span className="font-display text-base font-bold tracking-tight text-white">
                Krik<span className="text-[#00e676]">buzz</span>
              </span>
              <span className="ml-1 rounded bg-[#00e676]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#00ff87]">
                Live
              </span>
            </div>
          </Link>

          {/* Desktop Quick Team Links (Cricbuzz-inspired bar) */}
          <div className="hidden items-center gap-2 md:flex">
            <button
              type="button"
              onClick={() => handleQuickMatch('india-men')}
              className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-[#00e676]/50 hover:bg-[#00e676]/10 hover:text-[#00ff87]"
            >
              <span>🇮🇳</span>
              <span>India Men</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickMatch('india-women')}
              className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-sky-400/50 hover:bg-sky-500/10 hover:text-sky-300"
            >
              <span>🇮🇳</span>
              <span>India Women</span>
            </button>
            <Link
              to="/ask-ai"
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                location.pathname === '/ask-ai'
                  ? 'border-[#00e676]/60 bg-[#00e676]/15 text-[#00ff87]'
                  : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-[#00e676]/40 hover:text-[#00ff87]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#00e676]" />
              <span>Ask AI</span>
            </Link>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <Link
            to={`/match/${matches[0]?.id || 'demo'}`}
            className="hidden items-center gap-2 rounded-full border border-[#00e676]/30 bg-[#00e676]/10 px-3 py-1.5 text-xs font-semibold text-[#00ff87] transition hover:bg-[#00e676]/20 sm:flex"
          >
            <span className="live-dot" />
            <span>{isLiveBackend ? `${liveCount} Live` : `${liveCount} Live (Demo)`}</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="hidden items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20 sm:flex"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Admin</span>
                </Link>
              )}
              <div className="hidden items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-2.5 py-1 sm:flex">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#00e676] to-teal-500 text-xs font-bold text-[#050811]">
                  {user.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="leading-tight">
                  <p className="max-w-[110px] truncate text-xs font-semibold text-white">
                    {user.name}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-emerald-400">
                    {user.role}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={logoutDemo}
                aria-label="Log out"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 px-3 text-xs font-semibold text-slate-300 transition hover:border-rose-500/50 hover:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 px-3 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:text-white"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Login</span>
              </Link>
              <Link
                to="/signup"
                aria-label="Sign up"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#00e676] px-3.5 text-xs font-bold text-[#050811] transition hover:bg-[#00ff87] electric-glow"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Up</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
