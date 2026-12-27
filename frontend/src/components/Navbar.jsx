import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, LogOut, Sun, Moon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import TeamFlag from './TeamFlag';

export default function Navbar({ onOpenSidebar }) {
  const {
    user,
    logoutDemo,
    matches,
    setSelectedMatchId,
    backendMode,
    wsStatus,
    theme,
    toggleTheme,
  } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const liveMatches = matches.filter((m) => m.status === 'live');
  const primaryLive = liveMatches[0] || matches[0];
  const isLiveBackend = backendMode === 'live';

  const handleQuickMatch = (category) => {
    const found =
      matches.find((m) => m.category === category && m.status === 'live') ||
      matches.find((m) => m.category === category);
    if (found) {
      setSelectedMatchId(found.id);
      navigate(`/match/${found.id}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#26303b] bg-[#13181e]">
      {/* Main Header Row */}
      <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#26303b] text-[#e6edf3] transition hover:bg-[#1c242c] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Mobile Wordmark */}
          <Link to="/" className="flex items-center gap-2 lg:hidden">
            <span className="h-2.5 w-2.5 rounded-full bg-[#16a34a]" />
            <span className="font-display text-lg font-bold tracking-tight text-white">
              Krikbuzz
            </span>
          </Link>

          {/* Desktop Quick Links */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Quick filters">
            <button
              type="button"
              onClick={() => handleQuickMatch('india-men')}
              className="kb-topbar-link flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium text-[#cbd5e1] transition hover:bg-[#1c242c] hover:text-white"
            >
              <TeamFlag code="IND" size="sm" />
              <span>India Men</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickMatch('india-women')}
              className="kb-topbar-link flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium text-[#cbd5e1] transition hover:bg-[#1c242c] hover:text-white"
            >
              <TeamFlag code="IND" size="sm" />
              <span>India Women</span>
            </button>
            <Link
              to="/ask-ai"
              className={`kb-topbar-link rounded-md px-3 py-1.5 text-xs font-medium transition ${
                location.pathname === '/ask-ai'
                  ? 'bg-[#1c242c] text-white'
                  : 'text-[#cbd5e1] hover:bg-[#1c242c] hover:text-white'
              }`}
            >
              Ask AI
            </Link>
          </nav>

          {/* Subtle Live Match / Status Line (desktop) */}
          {primaryLive && (
            <Link
              to={`/match/${primaryLive.id}`}
              onClick={() => setSelectedMatchId(primaryLive.id)}
              className="hidden items-center gap-2 border-l border-[#26303b] pl-4 text-xs text-[#9aa6b2] transition hover:text-white xl:flex"
            >
              <span className="live-dot" />
              <span className="truncate font-medium text-[#e6edf3]">
                {primaryLive.teamA.shortName} vs {primaryLive.teamB.shortName}
              </span>
              <span className="text-[#6b7785]">
                {isLiveBackend ? `Live · ${wsStatus}` : 'Sample preview'}
              </span>
            </Link>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'cricbuzz' ? 'Switch to dark theme' : 'Switch to light theme'}
            title={theme === 'cricbuzz' ? 'Switch to dark theme' : 'Switch to light theme'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#26303b] text-[#9aa6b2] transition hover:bg-[#1c242c] hover:text-white"
          >
            {theme === 'cricbuzz' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="hidden rounded-md px-2.5 py-1.5 text-xs font-medium text-amber-400 transition hover:bg-[#1c242c] sm:inline-flex"
                >
                  Admin
                </Link>
              )}
              <div className="hidden items-center gap-2 pl-1 sm:flex">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1c242c] text-[11px] font-semibold text-white">
                  {user.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="max-w-[120px] truncate text-xs font-medium text-[#e6edf3]">
                  {user.name}
                </span>
              </div>
              <button
                type="button"
                onClick={logoutDemo}
                aria-label="Log out"
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#26303b] px-2.5 text-xs font-medium text-[#cbd5e1] transition hover:bg-[#1c242c] hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="inline-flex h-8 items-center rounded-md px-3 text-xs font-medium text-[#cbd5e1] transition hover:bg-[#1c242c] hover:text-white"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="inline-flex h-8 items-center rounded-md bg-[#16a34a] px-3.5 text-xs font-semibold text-white transition hover:bg-[#15803d]"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Thin Demo Notice Only When Backend Is Offline */}
      {!isLiveBackend && (
        <div className="border-t border-[#26303b] bg-[#161c22] px-4 py-1 text-center text-[11px] text-[#9aa6b2] sm:px-6 lg:text-left lg:px-8">
          Preview mode — showing simulated match data while the backend is offline.
        </div>
      )}
    </header>
  );
}
