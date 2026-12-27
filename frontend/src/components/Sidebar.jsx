import { NavLink, Link } from 'react-router-dom';
import {
  Home,
  Radio,
  Target,
  Trophy,
  MessageSquare,
  Sparkles,
  Settings,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/', icon: Home, end: true },
  { label: 'Live Matches', to: '/match/demo', icon: Radio, showLiveCount: true },
  { label: 'Predictions', to: '/predictions', icon: Target },
  { label: 'Leaderboard', to: '/leaderboard', icon: Trophy },
  { label: 'Fan Zone', to: '/fan-zone', icon: MessageSquare },
  { label: 'Ask AI', to: '/ask-ai', icon: Sparkles },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user, userPoints, simulatorRunning, matches } = useApp();
  const liveCount = matches.filter((m) => m.status === 'live').length;
  const primaryMatchId = matches.find((m) => m.status === 'live')?.id || matches[0]?.id || 'demo';

  const renderLinks = () => (
    <div className="flex h-full flex-col">
      {/* Brand Wordmark */}
      <div className="flex h-14 items-center justify-between border-b border-[#26303b] px-5">
        <Link to="/" onClick={onClose} className="flex items-center gap-2.5">
          <span className="h-3 w-3 rounded-full bg-[#16a34a]" />
          <span className="font-display text-lg font-extrabold tracking-tight text-white">
            Krikbuzz
          </span>
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#9aa6b2] hover:bg-[#1c242c] hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4" aria-label="Sidebar Navigation">
        {NAV_ITEMS.map(({ label, to, icon: Icon, showLiveCount, end }) => {
          const target = showLiveCount ? `/match/${primaryMatchId}` : to;
          return (
            <NavLink
              key={label}
              to={target}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#1c242c] text-white'
                    : 'text-[#9aa6b2] hover:bg-[#192028] hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 ${
                        isActive ? 'text-[#4ade80]' : 'text-[#6b7785] group-hover:text-[#cbd5e1]'
                      }`}
                    />
                    <span>{label}</span>
                  </span>
                  {showLiveCount && liveCount > 0 && (
                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#9aa6b2]">
                      <span className="live-dot" />
                      {liveCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}

        <div className="my-3 border-t border-[#26303b]" />

        <NavLink
          to="/admin"
          onClick={onClose}
          className={({ isActive }) =>
            `group flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition ${
              isActive
                ? 'bg-[#1c242c] text-white'
                : 'text-[#9aa6b2] hover:bg-[#192028] hover:text-white'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span className="flex items-center gap-3">
                <Settings
                  className={`h-4 w-4 ${
                    isActive ? 'text-amber-400' : 'text-[#6b7785] group-hover:text-[#cbd5e1]'
                  }`}
                />
                <span>Admin Studio</span>
              </span>
              {simulatorRunning && (
                <span className="text-[11px] font-medium text-[#4ade80]">On</span>
              )}
            </>
          )}
        </NavLink>
      </nav>

      {/* Simple Footer Account Summary */}
      <div className="border-t border-[#26303b] px-5 py-4">
        <p className="text-[11px] font-medium text-[#6b7785]">
          {user ? user.name : 'Your Fan Points'}
        </p>
        <p className="mt-0.5 font-display text-xl font-bold tabular-nums text-white">
          {userPoints.toLocaleString()} <span className="text-xs font-normal text-[#9aa6b2]">pts</span>
        </p>
        <Link
          to="/predictions"
          onClick={onClose}
          className="mt-2 inline-block text-xs font-medium text-[#4ade80] hover:underline"
        >
          Predict next over →
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-56 shrink-0 border-r border-[#26303b] bg-[#13181e] lg:block">
        <div className="sticky top-0 h-screen">{renderLinks()}</div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-64 max-w-[82vw] border-r border-[#26303b] bg-[#13181e]">
            {renderLinks()}
          </aside>
        </div>
      )}
    </>
  );
}
