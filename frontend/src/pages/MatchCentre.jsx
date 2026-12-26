import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  BarChart3,
  ClipboardList,
  MessageSquareText,
  Target,
  Sparkles,
  Calendar,
  Bell,
  BellOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import LiveScoreboard from '../components/LiveScoreboard';
import BallCommentary from '../components/BallCommentary';

const TABS = [
  { id: 'commentary', label: 'Commentary', icon: MessageSquareText },
  { id: 'scorecard', label: 'Scorecard', icon: ClipboardList },
  { id: 'stats', label: 'Match Stats', icon: BarChart3 },
];

export default function MatchCentre() {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const {
    matches,
    scorecards,
    commentaryMap,
    inningsSummariesMap,
    wicketNotificationsEnabled,
    toggleWicketNotifications,
    setSelectedMatchId,
  } = useApp();
  const [activeTab, setActiveTab] = useState('commentary');

  const match = matches.find((m) => m.id === matchId) || matches[0];
  const scorecard = scorecards[match.id];
  const commentary = commentaryMap[match.id] || [];
  const inningsSummaries = inningsSummariesMap[match.id] || [];
  const latestInningsSummary = inningsSummaries[inningsSummaries.length - 1] || null;

  useEffect(() => {
    if (match?.id) {
      setSelectedMatchId(match.id);
    }
  }, [match?.id, setSelectedMatchId]);

  const maxOverRuns = scorecard?.inningsStats?.overByOver
    ? Math.max(...scorecard.inningsStats.overByOver.map((o) => o.runs), 10)
    : 15;

  return (
    <div className="space-y-6">
      {/* Match Selector Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {matches.slice(0, 6).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => navigate(`/match/${m.id}`)}
              className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                m.id === match.id
                  ? 'border-[#00e676]/60 bg-[#00e676]/15 text-[#00ff87]'
                  : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600 hover:text-white'
              }`}
            >
              {m.status === 'live' && <span className="mr-1.5 text-[#00e676]">●</span>}
              {m.teamA.shortName} vs {m.teamB.shortName}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={toggleWicketNotifications}
          aria-label={wicketNotificationsEnabled ? 'Mute wicket alerts' : 'Enable wicket push alerts'}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
            wicketNotificationsEnabled
              ? 'border-[#00e676]/60 bg-[#00e676]/15 text-[#00ff87]'
              : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600 hover:text-white'
          }`}
        >
          {wicketNotificationsEnabled ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{wicketNotificationsEnabled ? 'Wicket Alerts On' : 'Wicket Alerts'}</span>
        </button>
      </div>

      {/* Hero Live Scoreboard */}
      <LiveScoreboard match={match} scorecard={scorecard} />

      {/* G2: AI Innings Summary with 3 Highlights */}
      {latestInningsSummary && (
        <div className="glass-panel rounded-2xl border border-[#00e676]/25 bg-gradient-to-r from-[#00e676]/[0.06] via-slate-900/80 to-cyan-500/[0.05] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#00ff87]" />
              <h3 className="font-display text-sm font-bold text-white">
                AI Innings {latestInningsSummary.innings} Summary · {latestInningsSummary.teamName} ({latestInningsSummary.score} in {latestInningsSummary.overs} ov)
              </h3>
            </div>
            <span className="rounded-full border border-[#00e676]/30 bg-[#00e676]/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#00ff87]">
              {latestInningsSummary.source === 'gemini' ? 'Gemini AI' : 'Grounded Summary'}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">{latestInningsSummary.summary}</p>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(latestInningsSummary.highlights || []).slice(0, 3).map((hl, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-slate-800/90 bg-slate-950/60 px-3 py-2 text-xs text-slate-200"
              >
                <span className="mr-1.5 font-mono font-bold text-[#00ff87]">0{idx + 1}</span>
                {hl}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Main Content + Utility Sidebar */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          {/* Tabs */}
          <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-800 bg-[#090e1c] p-1.5">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:flex-none ${
                  activeTab === id
                    ? 'bg-[#00e676] text-[#050811] shadow-sm shadow-emerald-500/20'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Tab Panel: Commentary */}
          {activeTab === 'commentary' && (
            scorecard ? (
              <BallCommentary entries={commentary} />
            ) : (
              <div className="glass-panel rounded-2xl p-8 text-center">
                <Calendar className="mx-auto h-8 w-8 text-sky-400" />
                <p className="mt-3 font-display text-base font-bold text-white">
                  {match.status === 'upcoming'
                    ? 'Match hasn’t started yet'
                    : 'Full ball-by-ball archive not loaded for this demo fixture'}
                </p>
                <p className="mt-1 text-xs text-slate-400">{match.statusText}</p>
              </div>
            )
          )}

          {/* Tab Panel: Scorecard */}
          {activeTab === 'scorecard' && (
            scorecard ? (
              <div className="space-y-5">
                {/* Batting Table */}
                <div className="glass-panel overflow-hidden rounded-2xl">
                  <div className="border-b border-slate-800 px-5 py-3.5">
                    <h3 className="font-display text-base font-bold text-white">
                      Batting Scorecard
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[540px] text-left text-sm">
                      <thead className="bg-slate-900/80 text-[11px] uppercase tracking-wider text-slate-400">
                        <tr>
                          <th className="px-5 py-3">Batter</th>
                          <th className="px-4 py-3 text-right">R</th>
                          <th className="px-4 py-3 text-right">B</th>
                          <th className="px-4 py-3 text-right">4s</th>
                          <th className="px-4 py-3 text-right">6s</th>
                          <th className="px-5 py-3 text-right">SR</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {scorecard.batting.map((b) => (
                          <tr
                            key={b.name}
                            className={b.batting ? 'bg-[#00e676]/[0.06]' : 'hover:bg-slate-800/30'}
                          >
                            <td className="px-5 py-3">
                              <p className="font-semibold text-white">
                                {b.name}
                                {b.batting && (
                                  <span className="ml-1.5 text-[#00ff87]">*</span>
                                )}
                              </p>
                              <p className="text-[11px] text-slate-400">{b.status}</p>
                            </td>
                            <td className="px-4 py-3 text-right font-display font-bold text-white tabular-nums">
                              {b.runs}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-xs text-slate-300 tabular-nums">
                              {b.balls}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-xs text-slate-300 tabular-nums">
                              {b.fours}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-xs text-slate-300 tabular-nums">
                              {b.sixes}
                            </td>
                            <td className="px-5 py-3 text-right font-mono text-xs text-[#00ff87] tabular-nums">
                              {b.sr}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="space-y-2 border-t border-slate-800 bg-slate-900/40 px-5 py-3.5 text-xs">
                    <p className="text-slate-300">
                      <span className="font-semibold text-white">Extras:</span>{' '}
                      {scorecard.inningsStats.extras}
                    </p>
                    <p className="text-slate-400">
                      <span className="font-semibold text-slate-200">Yet to bat:</span>{' '}
                      {scorecard.yetToBat.join(', ')}
                    </p>
                    {scorecard.fallOfWickets?.length > 0 && (
                      <p className="text-slate-400">
                        <span className="font-semibold text-slate-200">Fall of wickets:</span>{' '}
                        {scorecard.fallOfWickets
                          .map((f) => `${f.wicket} (${f.player}, ${f.over})`)
                          .join(' · ')}
                      </p>
                    )}
                  </div>
                </div>

                {/* Bowling Table */}
                <div className="glass-panel overflow-hidden rounded-2xl">
                  <div className="border-b border-slate-800 px-5 py-3.5">
                    <h3 className="font-display text-base font-bold text-white">
                      Bowling Figures
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-sm">
                      <thead className="bg-slate-900/80 text-[11px] uppercase tracking-wider text-slate-400">
                        <tr>
                          <th className="px-5 py-3">Bowler</th>
                          <th className="px-4 py-3 text-right">O</th>
                          <th className="px-4 py-3 text-right">M</th>
                          <th className="px-4 py-3 text-right">R</th>
                          <th className="px-4 py-3 text-right">W</th>
                          <th className="px-4 py-3 text-right">Dots</th>
                          <th className="px-5 py-3 text-right">Econ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {scorecard.bowling.map((bw) => (
                          <tr
                            key={bw.name}
                            className={bw.active ? 'bg-amber-500/[0.06]' : 'hover:bg-slate-800/30'}
                          >
                            <td className="px-5 py-3 font-semibold text-white">
                              {bw.name}
                              {bw.active && (
                                <span className="ml-2 rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-300">
                                  BOWLING
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-xs text-slate-300 tabular-nums">
                              {bw.overs}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-xs text-slate-400 tabular-nums">
                              {bw.maidens}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-xs text-slate-300 tabular-nums">
                              {bw.runs}
                            </td>
                            <td className="px-4 py-3 text-right font-display font-bold text-[#00ff87] tabular-nums">
                              {bw.wickets}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-xs text-slate-400 tabular-nums">
                              {bw.dots}
                            </td>
                            <td className="px-5 py-3 text-right font-mono text-xs text-amber-300 tabular-nums">
                              {bw.economy}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
                Scorecard will populate once this fixture begins (select a Live demo match above).
              </div>
            )
          )}

          {/* Tab Panel: Stats */}
          {activeTab === 'stats' && (
            scorecard?.inningsStats ? (
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {[
                    { label: 'Powerplay / Phase', value: scorecard.inningsStats.powerplay },
                    { label: 'Last 5 Overs', value: scorecard.inningsStats.lastFiveOvers },
                    { label: 'Projected Score', value: scorecard.inningsStats.projectedScore },
                    { label: 'Highest P’ship', value: scorecard.inningsStats.highestPartnership },
                    {
                      label: 'Boundaries',
                      value: `${scorecard.inningsStats.foursTotal}×4 · ${scorecard.inningsStats.sixesTotal}×6`,
                    },
                    { label: 'Dot Ball %', value: scorecard.inningsStats.dotBallPct },
                  ].map((stat) => (
                    <div key={stat.label} className="glass-panel rounded-2xl p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {stat.label}
                      </p>
                      <p className="mt-1.5 font-display text-base font-bold text-white">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Recent Overs Bar Chart */}
                <div className="glass-panel rounded-2xl p-5">
                  <h3 className="mb-4 font-display text-base font-bold text-white">
                    Runs per Recent Over (Demo)
                  </h3>
                  <div className="flex h-44 items-end gap-3 sm:gap-5">
                    {scorecard.inningsStats.overByOver.map((ov) => {
                      const heightPct = Math.max(12, Math.round((ov.runs / maxOverRuns) * 100));
                      return (
                        <div key={ov.over} className="flex flex-1 flex-col items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#00ff87]">
                            {ov.runs}
                            {ov.wickets > 0 ? 'W' : ''}
                          </span>
                          <div className="flex h-28 w-full items-end rounded-xl bg-slate-900/70 p-1">
                            <div
                              className={`w-full rounded-lg transition-all duration-500 ${
                                ov.wickets > 0
                                  ? 'bg-gradient-to-t from-rose-600 to-rose-400'
                                  : 'bg-gradient-to-t from-[#00b259] to-[#00ff87]'
                              }`}
                              style={{ height: `${heightPct}%` }}
                            />
                          </div>
                          <span className="font-mono text-[11px] text-slate-400">Ov {ov.over}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
                Match analytics become available when a match is in progress.
              </div>
            )
          )}
        </div>

        {/* Right Side Engagement CTAs */}
        <aside className="space-y-4 xl:col-span-4">
          <div className="glass-panel rounded-3xl border-[#00e676]/25 bg-gradient-to-br from-[#00e676]/10 via-[#0d1426] to-[#090e1c] p-5">
            <div className="flex items-center gap-2 text-[#00ff87]">
              <Target className="h-5 w-5" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider">
                Live Over Challenge
              </span>
            </div>
            <h3 className="mt-2 font-display text-lg font-bold text-white">
              Predict the next over & climb the leaderboard
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Pick between 0–5, 6–10, or 11+ runs before the countdown locks and earn instant demo
              fan points.
            </p>
            <Link
              to="/predictions"
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-[#00e676] py-2.5 text-xs font-bold text-[#050811] transition hover:bg-[#00ff87]"
            >
              Go to Predictions
            </Link>
          </div>

          <div className="glass-panel rounded-3xl border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 via-[#0d1426] to-[#090e1c] p-5">
            <div className="flex items-center gap-2 text-cyan-300">
              <Sparkles className="h-5 w-5" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider">
                Gemini AI Ready
              </span>
            </div>
            <h3 className="mt-2 font-display text-lg font-bold text-white">
              Ask the Match anything
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Query top scorers, required run rates, current partnerships, and wicket summaries in
              natural language.
            </p>
            <Link
              to="/ask-ai"
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/15 py-2.5 text-xs font-bold text-cyan-200 transition hover:bg-cyan-400 hover:text-[#050811]"
            >
              Open AI Assistant
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
