import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Radio,
  Target,
  Trophy,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { label: 'Overview', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Live Matches', to: '/match/demo', icon: Radio, badge: 'LIVE' },
  { label: 'Predictions', to: '/predictions', icon: Target },
  { label: 'Leaderboard', to: '/leaderboard', icon: Trophy },
  { label: 'Fan Zone', to: '/fan-zone', icon: MessageSquare },
  { label: 'Ask AI', to: '/ask-ai', icon: Sparkles, highlight: true },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user, userPoints, simulatorRunning } = useApp();

  const renderLinks = () => (
    <div className="flex h-full flex-col">
      {/* Brand Header */}
      <div className="flex h-[88px] items-center justify-between border-b border-slate-800/80 px-5">
        <Link to="/" onClick={onClose} className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#00ff87] to-[#00b259] text-[#050811] shadow-lg shadow-emerald-500/25">
            <Radio className="h-5 w-5 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display text-lg font-bold tracking-tight text-white">
                Krik<span className="text-[#00e676]">buzz</span>
              </span>
              <span className="rounded bg-[#00e676]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#00ff87]">
                Live
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-400">AI Match Centre</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5" aria-label="Sidebar Navigation">
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
          Match Platform
        </p>
        {NAV_ITEMS.map(({ label, to, icon: Icon, badge, highlight, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'border border-[#00e676]/35 bg-[#00e676]/12 text-[#00ff87] shadow-sm shadow-emerald-500/10'
                  : 'border border-transparent text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 transition ${
                      isActive
                        ? 'text-[#00ff87]'
                        : highlight
                          ? 'text-[#00e676]'
                          : 'text-slate-400 group-hover:text-white'
                    }`}
                  />
                  <span>{label}</span>
                </span>
                {badge && (
                  <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[9px] font-bold text-[#00ff87]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00ff87]" />
                    {badge}
                  </span>
                )}
                {highlight && !badge && (
                  <span className="rounded-full bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-cyan-300">
                    AI
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}

        <div className="pt-5">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Operations
          </p>
          <NavLink
            to="/admin"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'border border-amber-500/40 bg-amber-500/15 text-amber-300'
                  : 'border border-transparent text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`
            }
          >
            <span className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 text-amber-400" />
              <span>Admin Studio</span>
            </span>
            {simulatorRunning && (
              <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-300">
                ON
              </span>
            )}
          </NavLink>
        </div>
      </nav>

      {/* Bottom Fan Score / Profile Card */}
      <div className="border-t border-slate-800/80 p-3">
        <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-[#0a1224] p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Fan Points
            </span>
            <Zap className="h-3.5 w-3.5 text-[#00e676]" />
          </div>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-white">
            {userPoints.toLocaleString()}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {user ? `Signed in · ${user.name}` : 'Demo Fan Account'}
          </p>
          <Link
            to="/predictions"
            onClick={onClose}
            className="mt-3 flex w-full items-center justify-center rounded-lg bg-[#00e676]/15 py-1.5 text-xs font-semibold text-[#00ff87] transition hover:bg-[#00e676] hover:text-[#050811]"
          >
            Make Next Prediction
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-800/80 bg-[#070c18] lg:block">
        <div className="sticky top-0 h-screen">{renderLinks()}</div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] border-r border-slate-800 bg-[#070c18] shadow-2xl">
            {renderLinks()}
          </aside>
        </div>
      )}
    </>
  );
}
