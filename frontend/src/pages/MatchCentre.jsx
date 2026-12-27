import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Bell, BellOff, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import LiveScoreboard from '../components/LiveScoreboard';
import BallCommentary from '../components/BallCommentary';

const TABS = [
  { id: 'commentary', label: 'Commentary' },
  { id: 'scorecard', label: 'Scorecard' },
  { id: 'stats', label: 'Stats' },
];

function getBallStyle(ball) {
  if (ball === 'W') return 'bg-[#dc2626] text-white border-[#dc2626]';
  if (ball === '6') return 'bg-[#16a34a] text-white border-[#16a34a]';
  if (ball === '4') return 'bg-[#0284c7] text-white border-[#0284c7]';
  return 'bg-[#1c242c] text-[#cbd5e1] border-[#34404d]';
}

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
    askAIQuestion,
  } = useApp();
  const [activeTab, setActiveTab] = useState('commentary');
  const [quickQuestion, setQuickQuestion] = useState('');

  const match = matches.find((m) => m.id === matchId) || matches[0];
  const scorecard = scorecards[match.id];
  const commentary = commentaryMap[match.id] || [];
  const inningsSummaries = inningsSummariesMap[match.id] || [];
  const latestInningsSummary = inningsSummaries[inningsSummaries.length - 1] || null;

  const probEntries = match.winProbability ? Object.entries(match.winProbability) : [];
  const recentHighlights = commentary
    .filter((c) => c.type === 'wicket' || c.type === 'six' || c.type === 'four')
    .slice(0, 5);

  useEffect(() => {
    if (match?.id) {
      setSelectedMatchId(match.id);
    }
  }, [match?.id, setSelectedMatchId]);

  const maxOverRuns = scorecard?.inningsStats?.overByOver?.length
    ? Math.max(...scorecard.inningsStats.overByOver.map((o) => o.runs), 10)
    : 15;

  const handleQuickAsk = (e) => {
    e.preventDefault();
    const q = quickQuestion.trim();
    if (!q) return;
    askAIQuestion(q);
    setQuickQuestion('');
    navigate('/ask-ai');
  };

  return (
    <div className="space-y-6">
      {/* Match Switcher & Alerts */}
      <div className="flex items-center justify-between gap-3 border-b border-[#26303b] pb-3">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {matches.slice(0, 6).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => navigate(`/match/${m.id}`)}
              className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                m.id === match.id
                  ? 'bg-[#1c242c] text-white'
                  : 'text-[#9aa6b2] hover:bg-[#192028] hover:text-white'
              }`}
            >
              {m.status === 'live' && <span className="mr-1.5 text-[#ef4444]">●</span>}
              {m.teamA.shortName} vs {m.teamB.shortName}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={toggleWicketNotifications}
          aria-label={wicketNotificationsEnabled ? 'Mute wicket alerts' : 'Enable wicket alerts'}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition ${
            wicketNotificationsEnabled
              ? 'border-[#16a34a]/60 bg-[#16a34a]/15 text-[#4ade80]'
              : 'border-[#26303b] text-[#9aa6b2] hover:bg-[#1c242c] hover:text-white'
          }`}
        >
          {wicketNotificationsEnabled ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">
            {wicketNotificationsEnabled ? 'Alerts on' : 'Wicket alerts'}
          </span>
        </button>
      </div>

      {/* Main Scoreboard */}
      <LiveScoreboard match={match} scorecard={scorecard} />

      {/* Innings Summary (when available) */}
      {latestInningsSummary && (
        <div className="kb-surface rounded-lg p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#26303b] pb-2.5">
            <h3 className="font-display text-sm font-bold text-white">
              Innings {latestInningsSummary.innings} Summary — {latestInningsSummary.teamName}{' '}
              ({latestInningsSummary.score}, {latestInningsSummary.overs} ov)
            </h3>
            <span className="text-[11px] text-[#6b7785]">
              {latestInningsSummary.source === 'gemini' ? 'Gemini summary' : 'Match summary'}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#b6c2cf]">
            {latestInningsSummary.summary}
          </p>
          <ul className="mt-3 space-y-1.5 text-xs text-[#9aa6b2]">
            {(latestInningsSummary.highlights || []).slice(0, 3).map((hl, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="font-semibold text-[#4ade80]">{idx + 1}.</span>
                <span>{hl}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Main 8/4 Split */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          {/* Underline Tabs */}
          <div className="flex items-center gap-6 border-b border-[#26303b]">
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`border-b-2 pb-2.5 text-sm font-medium transition ${
                  activeTab === id
                    ? 'border-[#16a34a] text-white'
                    : 'border-transparent text-[#9aa6b2] hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'commentary' &&
            (scorecard ? (
              <BallCommentary entries={commentary} />
            ) : (
              <div className="kb-surface rounded-lg p-10 text-center text-sm text-[#9aa6b2]">
                {match.status === 'upcoming'
                  ? 'Commentary will begin at the start of play.'
                  : 'Ball-by-ball commentary is not available for this fixture.'}
              </div>
            ))}

          {activeTab === 'scorecard' &&
            (scorecard ? (
              <div className="space-y-6">
                <div className="kb-surface overflow-hidden rounded-lg">
                  <div className="border-b border-[#26303b] px-5 py-3">
                    <h3 className="font-display text-sm font-bold text-white">Batting</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-sm">
                      <thead className="border-b border-[#26303b] text-xs font-medium text-[#6b7785]">
                        <tr>
                          <th className="px-5 py-2.5">Batter</th>
                          <th className="px-4 py-2.5 text-right">R</th>
                          <th className="px-4 py-2.5 text-right">B</th>
                          <th className="px-4 py-2.5 text-right">4s</th>
                          <th className="px-4 py-2.5 text-right">6s</th>
                          <th className="px-5 py-2.5 text-right">SR</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#26303b]">
                        {scorecard.batting.map((b) => (
                          <tr key={b.name} className={b.batting ? 'bg-[#16a34a]/[0.06]' : ''}>
                            <td className="px-5 py-3">
                              <p className="font-medium text-white">
                                {b.name}
                                {b.batting && <span className="ml-1 text-[#4ade80]">*</span>}
                              </p>
                              <p className="text-xs text-[#6b7785]">{b.status}</p>
                            </td>
                            <td className="px-4 py-3 text-right font-semibold text-white tabular-nums">
                              {b.runs}
                            </td>
                            <td className="px-4 py-3 text-right text-[#9aa6b2] tabular-nums">
                              {b.balls}
                            </td>
                            <td className="px-4 py-3 text-right text-[#9aa6b2] tabular-nums">
                              {b.fours}
                            </td>
                            <td className="px-4 py-3 text-right text-[#9aa6b2] tabular-nums">
                              {b.sixes}
                            </td>
                            <td className="px-5 py-3 text-right text-[#9aa6b2] tabular-nums">
                              {b.sr}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="space-y-1.5 border-t border-[#26303b] bg-[#13181e] px-5 py-3 text-xs text-[#9aa6b2]">
                    <p>
                      <span className="font-medium text-[#e6edf3]">Extras:</span>{' '}
                      {scorecard.inningsStats.extras}
                    </p>
                    <p>
                      <span className="font-medium text-[#e6edf3]">Yet to bat:</span>{' '}
                      {scorecard.yetToBat.join(', ')}
                    </p>
                    {scorecard.fallOfWickets?.length > 0 && (
                      <p>
                        <span className="font-medium text-[#e6edf3]">Fall of wickets:</span>{' '}
                        {scorecard.fallOfWickets
                          .map((f) => `${f.wicket} (${f.player}, ${f.over})`)
                          .join(', ')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="kb-surface overflow-hidden rounded-lg">
                  <div className="border-b border-[#26303b] px-5 py-3">
                    <h3 className="font-display text-sm font-bold text-white">Bowling</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[500px] text-left text-sm">
                      <thead className="border-b border-[#26303b] text-xs font-medium text-[#6b7785]">
                        <tr>
                          <th className="px-5 py-2.5">Bowler</th>
                          <th className="px-4 py-2.5 text-right">O</th>
                          <th className="px-4 py-2.5 text-right">M</th>
                          <th className="px-4 py-2.5 text-right">R</th>
                          <th className="px-4 py-2.5 text-right">W</th>
                          <th className="px-4 py-2.5 text-right">Dots</th>
                          <th className="px-5 py-2.5 text-right">Econ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#26303b]">
                        {scorecard.bowling.map((bw) => (
                          <tr key={bw.name} className={bw.active ? 'bg-amber-500/[0.06]' : ''}>
                            <td className="px-5 py-3 font-medium text-white">
                              {bw.name}
                              {bw.active && (
                                <span className="ml-2 text-[11px] font-medium text-amber-400">
                                  (bowling)
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right text-[#9aa6b2] tabular-nums">{bw.overs}</td>
                            <td className="px-4 py-3 text-right text-[#9aa6b2] tabular-nums">{bw.maidens}</td>
                            <td className="px-4 py-3 text-right text-[#9aa6b2] tabular-nums">{bw.runs}</td>
                            <td className="px-4 py-3 text-right font-semibold text-white tabular-nums">{bw.wickets}</td>
                            <td className="px-4 py-3 text-right text-[#9aa6b2] tabular-nums">{bw.dots}</td>
                            <td className="px-5 py-3 text-right text-[#9aa6b2] tabular-nums">{bw.economy}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <div className="kb-surface rounded-lg p-10 text-center text-sm text-[#9aa6b2]">
                Scorecard will populate once play begins.
              </div>
            ))}

          {activeTab === 'stats' &&
            (scorecard?.inningsStats ? (
              <div className="space-y-6">
                <div className="kb-surface grid grid-cols-2 divide-y divide-[#26303b] rounded-lg sm:grid-cols-3 sm:divide-x">
                  {[
                    { label: 'Phase', value: scorecard.inningsStats.powerplay },
                    { label: 'Last 5 overs', value: scorecard.inningsStats.lastFiveOvers },
                    { label: 'Projected score', value: scorecard.inningsStats.projectedScore },
                    { label: 'Best partnership', value: scorecard.inningsStats.highestPartnership },
                    {
                      label: 'Boundaries',
                      value: `${scorecard.inningsStats.foursTotal} fours, ${scorecard.inningsStats.sixesTotal} sixes`,
                    },
                    { label: 'Dot ball %', value: scorecard.inningsStats.dotBallPct },
                  ].map((stat) => (
                    <div key={stat.label} className="p-4">
                      <p className="text-xs text-[#6b7785]">{stat.label}</p>
                      <p className="mt-1 text-sm font-semibold text-white">{stat.value}</p>
                    </div>
                  ))}
                </div>

                {scorecard.inningsStats.overByOver?.length > 0 && (
                  <div className="kb-surface rounded-lg p-5">
                    <h3 className="mb-4 font-display text-sm font-bold text-white">
                      Runs per recent over
                    </h3>
                    <div className="flex h-40 items-end gap-3 sm:gap-5">
                      {scorecard.inningsStats.overByOver.map((ov) => {
                        const heightPct = Math.max(12, Math.round((ov.runs / maxOverRuns) * 100));
                        return (
                          <div key={ov.over} className="flex flex-1 flex-col items-center gap-2">
                            <span className="text-xs font-semibold text-[#e6edf3] tabular-nums">
                              {ov.runs}
                              {ov.wickets > 0 ? 'W' : ''}
                            </span>
                            <div className="flex h-24 w-full items-end rounded bg-[#1c242c] p-0.5">
                              <div
                                className={`w-full rounded-sm ${
                                  ov.wickets > 0 ? 'bg-amber-500' : 'bg-[#16a34a]'
                                }`}
                                style={{ height: `${heightPct}%` }}
                              />
                            </div>
                            <span className="text-[11px] text-[#6b7785]">Ov {ov.over}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="kb-surface rounded-lg p-10 text-center text-sm text-[#9aa6b2]">
                Stats will appear once the match is underway.
              </div>
            ))}
        </div>

        {/* Calm Editorial Right Column (sections separated cleanly with dividers) */}
        <aside className="space-y-6 xl:col-span-4">
          {probEntries.length === 2 && (
            <div className="border-b border-[#26303b] pb-5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#9aa6b2]">
                Win Probability
              </h3>
              <div className="mt-2.5 flex items-baseline justify-between text-sm font-semibold tabular-nums">
                <span className="text-sky-400">
                  {probEntries[0][0]} {probEntries[0][1]}%
                </span>
                <span className="text-amber-400">
                  {probEntries[1][0]} {probEntries[1][1]}%
                </span>
              </div>
              <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full bg-[#1c242c]">
                <div className="bg-sky-400" style={{ width: `${probEntries[0][1]}%` }} />
                <div className="bg-amber-400" style={{ width: `${probEntries[1][1]}%` }} />
              </div>
            </div>
          )}

          {match.recentBalls && (
            <div className="border-b border-[#26303b] pb-5">
              <div className="flex items-center justify-between text-xs">
                <h3 className="font-semibold uppercase tracking-wide text-[#9aa6b2]">
                  Recent Balls
                </h3>
                {match.partnership && (
                  <span className="text-[#9aa6b2] tabular-nums">
                    P’ship {match.partnership.runs} ({match.partnership.balls})
                  </span>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {match.recentBalls.map((ball, idx) => (
                  <span
                    key={`${ball}-${idx}`}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold ${getBallStyle(
                      ball
                    )}`}
                  >
                    {ball}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="border-b border-[#26303b] pb-5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#9aa6b2]">
              Next-Over Prediction
            </h3>
            <p className="mt-2 text-sm text-[#cbd5e1]">
              Think you know what happens next over? Pick a runs range before it starts.
            </p>
            <Link
              to="/predictions"
              className="mt-3 inline-flex items-center rounded-md bg-[#16a34a] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#15803d]"
            >
              Make a prediction
            </Link>
          </div>

          <div className="border-b border-[#26303b] pb-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#9aa6b2]">
                Ask about this match
              </h3>
              <Link to="/ask-ai" className="text-xs font-medium text-[#4ade80] hover:underline">
                Open chat
              </Link>
            </div>
            <form onSubmit={handleQuickAsk} className="mt-2.5 flex gap-2">
              <input
                type="text"
                value={quickQuestion}
                onChange={(e) => setQuickQuestion(e.target.value)}
                placeholder="Who is the top scorer?"
                aria-label="Ask AI about this match"
                className="h-9 flex-1 rounded-md border border-[#26303b] bg-[#161c22] px-3 text-xs text-white placeholder-[#6b7785] outline-none focus:border-[#16a34a]"
              />
              <button
                type="submit"
                disabled={!quickQuestion.trim()}
                aria-label="Ask AI"
                className="inline-flex h-9 items-center justify-center rounded-md bg-[#1c242c] px-3 text-xs font-medium text-white transition hover:bg-[#26303b] disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>

          {recentHighlights.length > 0 && (
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#9aa6b2]">
                Key Moments
              </h3>
              <ul className="divide-y divide-[#26303b]">
                {recentHighlights.map((hl) => (
                  <li key={hl.id} className="py-2.5 text-xs">
                    <span className="font-semibold text-[#9aa6b2] tabular-nums">{hl.over} ov</span>
                    <span className="mx-1.5 text-[#6b7785]">·</span>
                    <span className="text-[#e6edf3]">{hl.title}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
