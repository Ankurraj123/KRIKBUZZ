import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Play,
  Pause,
  Zap,
  Radio,
  Activity,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const MANUAL_EVENTS = [
  { runs: 0, label: '0', type: 'dot', text: 'Admin simulated dot ball — sharp line outside off.' },
  { runs: 1, label: '1', type: 'normal', text: 'Admin simulated single tucked to deep square leg.' },
  { runs: 2, label: '2', type: 'normal', text: 'Admin simulated brace pushed into the off-side gap.' },
  { runs: 4, label: '4', type: 'four', text: 'Admin simulated FOUR! Driven crisply to the cover rope.' },
  { runs: 6, label: '6', type: 'six', text: 'Admin simulated SIX! Launched cleanly over long-on!' },
  { runs: 0, label: 'W', type: 'wicket', text: 'Admin simulated WICKET! High catch taken safely at deep mid-wicket.' },
];

export default function Admin() {
  const {
    user,
    matches,
    simulatorRunning,
    setSimulatorRunning,
    simulatorMatchId,
    setSimulatorMatchId,
    simulatorBallCount,
    simulatorSpeedMs,
    setSimulatorSpeedMs,
    triggerSimulatedBall,
  } = useApp();

  const liveMatches = matches.filter((m) => m.status === 'live');
  const activeMatch = matches.find((m) => m.id === simulatorMatchId) || liveMatches[0];
  const battingSide = activeMatch
    ? activeMatch[activeMatch.currentInnings === 2 ? 'teamB' : 'teamA']
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin-Only Studio (Demo Presentation)
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
            Match Simulator & Controls
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Broadcast simulated deliveries in real time across the Home ticker, Match Centre, and
            commentary stream.
          </p>
        </div>

        {activeMatch && (
          <Link
            to={`/match/${activeMatch.id}`}
            className="inline-flex items-center gap-2 rounded-xl border border-[#00e676]/40 bg-[#00e676]/10 px-4 py-2 text-xs font-bold text-[#00ff87] transition hover:bg-[#00e676] hover:text-[#050811]"
          >
            Watch Live Output
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* Role notice when not signed in as admin */}
      {user?.role !== 'admin' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
            <span>
              In live mode, simulator controls require a real Admin JWT token (403 Forbidden for fan accounts).
            </span>
          </div>
          <Link
            to="/login"
            className="rounded-lg bg-amber-400 px-3 py-1.5 font-bold text-[#050811] transition hover:bg-amber-300"
          >
            Sign In as Admin
          </Link>
        </div>
      )}

      {/* Simulator Control Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <Radio
                className={`h-5 w-5 ${simulatorRunning ? 'text-[#00ff87]' : 'text-slate-500'}`}
              />
              <div>
                <h2 className="font-display text-lg font-bold text-white">Auto Ball Simulator</h2>
                <p className="text-xs text-slate-400">
                  Status:{' '}
                  <strong className={simulatorRunning ? 'text-[#00ff87]' : 'text-slate-300'}>
                    {simulatorRunning ? 'Running Live' : 'Paused'}
                  </strong>{' '}
                  · {simulatorBallCount} balls pushed this session
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSimulatorRunning((r) => !r)}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                simulatorRunning
                  ? 'bg-rose-500 text-white hover:bg-rose-400'
                  : 'bg-[#00e676] text-[#050811] hover:bg-[#00ff87] electric-glow'
              }`}
            >
              {simulatorRunning ? (
                <>
                  <Pause className="h-4 w-4" /> Pause Simulator
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" /> Start Simulator
                </>
              )}
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sim-match" className="mb-1.5 block text-xs font-semibold text-slate-300">
                Target Live Match
              </label>
              <select
                id="sim-match"
                value={simulatorMatchId}
                onChange={(e) => setSimulatorMatchId(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white outline-none focus:border-[#00e676]"
              >
                {liveMatches.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.teamA.shortName} vs {m.teamB.shortName} ({m.format})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sim-speed" className="mb-1.5 block text-xs font-semibold text-slate-300">
                Delivery Interval
              </label>
              <select
                id="sim-speed"
                value={simulatorSpeedMs}
                onChange={(e) => setSimulatorSpeedMs(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white outline-none focus:border-[#00e676]"
              >
                <option value={2000}>Fast (2.0s / ball)</option>
                <option value={3500}>Normal (3.5s / ball)</option>
                <option value={6000}>Realistic (6.0s / ball)</option>
              </select>
            </div>
          </div>

          {/* Manual Ball Push */}
          <div className="mt-6">
            <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Zap className="h-3.5 w-3.5 text-[#00e676]" />
              Push Manual Ball Event
            </p>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
              {MANUAL_EVENTS.map((ev) => (
                <button
                  key={ev.label}
                  type="button"
                  onClick={() => triggerSimulatedBall(simulatorMatchId, ev)}
                  className={`h-12 rounded-xl border font-display text-base font-extrabold transition active:scale-95 ${
                    ev.type === 'wicket'
                      ? 'border-rose-500/50 bg-rose-500/15 text-rose-300 hover:bg-rose-500 hover:text-white'
                      : ev.type === 'six'
                        ? 'border-[#00e676]/60 bg-[#00e676]/15 text-[#00ff87] hover:bg-[#00e676] hover:text-[#050811]'
                        : ev.type === 'four'
                          ? 'border-sky-500/50 bg-sky-500/15 text-sky-300 hover:bg-sky-500 hover:text-[#050811]'
                          : 'border-slate-700 bg-slate-900 text-white hover:border-slate-500'
                  }`}
                >
                  {ev.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Telemetry Preview */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-5">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <Activity className="h-5 w-5 text-[#00e676]" />
            Active Feed Preview
          </h2>
          {activeMatch && battingSide ? (
            <div className="mt-4 space-y-4">
              <div className="rounded-2xl border border-[#00e676]/30 bg-[#00e676]/[0.07] p-4">
                <p className="text-xs font-semibold text-slate-300">{activeMatch.series}</p>
                <div className="mt-2 flex items-baseline justify-between tabular-nums">
                  <span className="font-display text-xl font-bold text-white">
                    {battingSide.flag} {battingSide.shortName}
                  </span>
                  <span className="font-display text-3xl font-extrabold text-[#00ff87]">
                    {battingSide.score}
                  </span>
                </div>
                <div className="mt-1 flex justify-between font-mono text-xs text-slate-300">
                  <span>Overs: {battingSide.overs}</span>
                  <span>CRR: {battingSide.crr}</span>
                </div>
              </div>
              <p className="text-xs text-slate-300">{activeMatch.statusText}</p>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Last 6:
                </span>
                {(activeMatch.recentBalls || []).map((b, i) => (
                  <span
                    key={`${b}-${i}`}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-700 bg-slate-900 font-mono text-xs font-bold text-white"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-400">Select a live match to preview.</p>
          )}
        </div>
      </div>

      {/* Match Management Table */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="border-b border-slate-800 px-5 py-4">
          <h2 className="font-display text-base font-bold text-white">Match Management</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-900/80 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3">Match</th>
                <th className="px-4 py-3">Format</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {matches.map((m) => (
                <tr key={m.id} className="hover:bg-slate-800/30">
                  <td className="px-5 py-3">
                    <p className="font-semibold text-white">
                      {m.teamA.flag} {m.teamA.shortName} vs {m.teamB.flag} {m.teamB.shortName}
                    </p>
                    <p className="text-[11px] text-slate-400">{m.venue}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-300">{m.format}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        m.status === 'live'
                          ? 'bg-[#00e676]/15 text-[#00ff87]'
                          : m.status === 'upcoming'
                            ? 'bg-sky-500/15 text-sky-300'
                            : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-300 tabular-nums">
                    {m.teamA.score} / {m.teamB.score}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      to={`/match/${m.id}`}
                      className="text-xs font-semibold text-[#00e676] hover:underline"
                    >
                      Inspect →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
