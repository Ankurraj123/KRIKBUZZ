import { Link } from 'react-router-dom';
import { Play, Pause, AlertCircle, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import TeamFlag from '../components/TeamFlag';

const MANUAL_EVENTS = [
  { runs: 0, label: '0', type: 'dot', text: 'Admin simulated dot ball.' },
  { runs: 1, label: '1', type: 'normal', text: 'Admin simulated single.' },
  { runs: 2, label: '2', type: 'normal', text: 'Admin simulated two runs.' },
  { runs: 4, label: '4', type: 'four', text: 'Admin simulated four.' },
  { runs: 6, label: '6', type: 'six', text: 'Admin simulated six.' },
  { runs: 0, label: 'W', type: 'wicket', text: 'Admin simulated wicket.' },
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
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#26303b] pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Admin Studio
          </h1>
          <p className="mt-1 text-sm text-[#9aa6b2]">
            Control the live ball simulator and inspect active matches.
          </p>
        </div>

        {activeMatch && (
          <Link
            to={`/match/${activeMatch.id}`}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#26303b] px-3.5 py-2 text-xs font-medium text-[#e6edf3] transition hover:bg-[#1c242c]"
          >
            Open match
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* Access Notice */}
      {user?.role !== 'admin' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
            Live simulator actions require an admin account.
          </span>
          <Link to="/login" className="font-semibold text-amber-300 hover:underline">
            Sign in as admin →
          </Link>
        </div>
      )}

      {/* Simulator Controls & Active Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="kb-surface rounded-lg p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#26303b] pb-4">
            <div>
              <h2 className="font-display text-base font-bold text-white">Ball Simulator</h2>
              <p className="mt-0.5 text-xs text-[#9aa6b2]">
                Status:{' '}
                <span className={simulatorRunning ? 'font-medium text-[#4ade80]' : 'text-[#cbd5e1]'}>
                  {simulatorRunning ? 'Running' : 'Paused'}
                </span>
                {' · '}
                {simulatorBallCount} balls this session
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSimulatorRunning((r) => !r)}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold text-white transition ${
                simulatorRunning
                  ? 'bg-[#dc2626] hover:bg-[#b91c1c]'
                  : 'bg-[#16a34a] hover:bg-[#15803d]'
              }`}
            >
              {simulatorRunning ? (
                <>
                  <Pause className="h-3.5 w-3.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" /> Start
                </>
              )}
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sim-match" className="mb-1.5 block text-xs font-medium text-[#9aa6b2]">
                Target match
              </label>
              <select
                id="sim-match"
                value={simulatorMatchId}
                onChange={(e) => setSimulatorMatchId(e.target.value)}
                className="h-10 w-full rounded-md border border-[#26303b] bg-[#101418] px-3 text-sm text-white outline-none focus:border-[#16a34a]"
              >
                {liveMatches.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.teamA.shortName} vs {m.teamB.shortName} ({m.format})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sim-speed" className="mb-1.5 block text-xs font-medium text-[#9aa6b2]">
                Interval
              </label>
              <select
                id="sim-speed"
                value={simulatorSpeedMs}
                onChange={(e) => setSimulatorSpeedMs(Number(e.target.value))}
                className="h-10 w-full rounded-md border border-[#26303b] bg-[#101418] px-3 text-sm text-white outline-none focus:border-[#16a34a]"
              >
                <option value={2000}>Fast (2.0s / ball)</option>
                <option value={3000}>Standard (3.0s / ball)</option>
                <option value={6000}>Slow (6.0s / ball)</option>
              </select>
            </div>
          </div>

          <div className="mt-6">
            <p className="mb-2.5 text-xs font-medium text-[#9aa6b2]">Manual delivery</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {MANUAL_EVENTS.map((ev) => (
                <button
                  key={ev.label}
                  type="button"
                  onClick={() => triggerSimulatedBall(simulatorMatchId, ev)}
                  className={`h-10 rounded-md border text-sm font-semibold transition ${
                    ev.type === 'wicket'
                      ? 'border-[#dc2626]/60 bg-[#dc2626]/15 text-[#f87171] hover:bg-[#dc2626] hover:text-white'
                      : ev.type === 'six'
                        ? 'border-[#16a34a]/60 bg-[#16a34a]/15 text-[#4ade80] hover:bg-[#16a34a] hover:text-white'
                        : ev.type === 'four'
                          ? 'border-sky-500/50 bg-sky-500/15 text-sky-400 hover:bg-sky-600 hover:text-white'
                          : 'border-[#26303b] bg-[#101418] text-white hover:bg-[#1c242c]'
                  }`}
                >
                  {ev.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active Match Preview */}
        <div className="kb-surface rounded-lg p-6 lg:col-span-5">
          <h2 className="font-display text-base font-bold text-white">Active Feed</h2>
          {activeMatch && battingSide ? (
            <div className="mt-4 space-y-4">
              <div className="border-y border-[#26303b] py-4">
                <p className="text-xs text-[#9aa6b2]">{activeMatch.series}</p>
                <div className="mt-2 flex items-baseline justify-between">
                  <div className="flex items-center gap-2.5">
                    <TeamFlag code={battingSide.code} shortName={battingSide.shortName} size="md" />
                    <span className="font-display text-lg font-bold text-white">
                      {battingSide.name}
                    </span>
                  </div>
                  <span className="font-display text-2xl font-bold tabular-nums text-white">
                    {battingSide.score}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#9aa6b2] tabular-nums">
                  {battingSide.overs} ov · CRR {battingSide.crr}
                </p>
              </div>
              <p className="text-xs text-[#cbd5e1]">{activeMatch.statusText}</p>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs text-[#6b7785]">Recent:</span>
                {(activeMatch.recentBalls || []).map((b, i) => (
                  <span
                    key={`${b}-${i}`}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[#34404d] bg-[#1c242c] text-xs font-semibold text-white"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-[#9aa6b2]">Select a live match to preview.</p>
          )}
        </div>
      </div>

      {/* Matches Table */}
      <div className="kb-surface overflow-hidden rounded-lg">
        <div className="border-b border-[#26303b] px-5 py-3.5">
          <h2 className="font-display text-sm font-bold text-white">All Matches</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="border-b border-[#26303b] text-xs font-medium text-[#6b7785]">
              <tr>
                <th className="px-5 py-3">Match</th>
                <th className="px-4 py-3">Format</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#26303b]">
              {matches.map((m) => (
                <tr key={m.id} className="hover:bg-[#192028]">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <TeamFlag code={m.teamA.code} shortName={m.teamA.shortName} size="sm" />
                      <span className="font-medium text-white">{m.teamA.shortName}</span>
                      <span className="text-xs text-[#6b7785]">vs</span>
                      <TeamFlag code={m.teamB.code} shortName={m.teamB.shortName} size="sm" />
                      <span className="font-medium text-white">{m.teamB.shortName}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#6b7785]">{m.venue}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#9aa6b2]">{m.format}</td>
                  <td className="px-4 py-3 text-xs capitalize">
                    <span
                      className={
                        m.status === 'live'
                          ? 'font-medium text-[#4ade80]'
                          : m.status === 'upcoming'
                            ? 'text-sky-400'
                            : 'text-[#9aa6b2]'
                      }
                    >
                      {m.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#cbd5e1] tabular-nums">
                    {m.teamA.score} / {m.teamB.score}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      to={`/match/${m.id}`}
                      className="text-xs font-medium text-[#4ade80] hover:underline"
                    >
                      Inspect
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
