import { MapPin, Activity, Zap, Shield } from 'lucide-react';

function getBallBadgeStyle(ball) {
  if (ball === 'W') return 'bg-rose-500/20 text-rose-300 border-rose-500/50';
  if (ball === '6') return 'bg-[#00e676]/20 text-[#00ff87] border-[#00e676]/60';
  if (ball === '4') return 'bg-sky-500/20 text-sky-300 border-sky-500/50';
  if (ball === '0') return 'bg-slate-800 text-slate-400 border-slate-700';
  return 'bg-slate-900 text-slate-100 border-slate-700';
}

export default function LiveScoreboard({ match, scorecard }) {
  const isLive = match.status === 'live';
  const battingTeam = match.currentInnings === 2 ? match.teamB : match.teamA;
  const bowlingTeam = match.currentInnings === 2 ? match.teamA : match.teamB;

  const probEntries = match.winProbability ? Object.entries(match.winProbability) : [];

  return (
    <section className="glass-panel relative overflow-hidden rounded-3xl border-slate-700/70 p-5 sm:p-6">
      {/* Subtle Ambient Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#00e676]/10 blur-3xl"
      />

      {/* Top Meta Row */}
      <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {isLive ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00e676]/15 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#00ff87]">
                <span className="live-dot scale-75" />
                {match.alwaysLive ? 'Live · Backend' : 'Live · Sample Data'}
              </span>
            ) : (
              <span className="rounded-full bg-slate-800 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-300">
                {match.status}
              </span>
            )}
            <span className="rounded-full border border-slate-700 bg-slate-900/80 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-300">
              {match.format}
            </span>
            {match.inningsLabel && (
              <span className="text-xs font-medium text-slate-400">{match.inningsLabel}</span>
            )}
          </div>
          <h1 className="mt-2 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
            {match.teamA.name} vs {match.teamB.name}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
            <span>{match.series}</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#00e676]" />
              {match.venue}
            </span>
          </p>
        </div>

        {/* Toss pill */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2 text-xs text-slate-300">
          {match.toss}
        </div>
      </div>

      {/* Main Scores Comparison */}
      <div className="relative mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[battingTeam, bowlingTeam].map((team, index) => {
              const isBattingNow = index === 0 && isLive;
              return (
                <div
                  key={team.shortName}
                  className={`rounded-2xl border p-4 ${
                    isBattingNow
                      ? 'border-[#00e676]/40 bg-gradient-to-br from-[#00e676]/[0.09] to-slate-900/90'
                      : 'border-slate-800 bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-xl">
                        {team.flag}
                      </span>
                      <div>
                        <p className="font-display text-sm font-bold text-white">{team.name}</p>
                        <p className="text-[11px] font-medium text-slate-400">
                          {isBattingNow ? 'Batting Now' : 'Completed / Next'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-baseline gap-2 tabular-nums">
                    <span className="font-display text-3xl font-extrabold tracking-tight text-white">
                      {team.score}
                    </span>
                    {team.overs && team.overs !== '—' && team.overs !== '0.0' && (
                      <span className="font-mono text-xs text-slate-400">({team.overs} ov)</span>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-3 font-mono text-[11px] text-slate-300">
                    {team.crr && team.crr !== '—' && (
                      <span>
                        CRR: <strong className="text-white">{team.crr}</strong>
                      </span>
                    )}
                    {team.rrr && (
                      <span>
                        RRR: <strong className="text-amber-300">{team.rrr}</strong>
                      </span>
                    )}
                    {team.target && (
                      <span>
                        Target: <strong className="text-[#00ff87]">{team.target}</strong>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-3 flex items-center gap-2 rounded-xl border border-[#00e676]/25 bg-[#00e676]/[0.07] px-3.5 py-2 text-xs font-semibold text-[#00ff87]">
            <Activity className="h-4 w-4 shrink-0" />
            <span>{match.statusText}</span>
          </p>
        </div>

        {/* Win Probability & Recent Balls */}
        <div className="space-y-3 lg:col-span-5">
          {probEntries.length === 2 && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-slate-400">
                  Demo Win Probability
                </span>
                <span className="font-mono text-[11px] text-emerald-400">AI Model</span>
              </div>
              <div className="mb-1.5 flex justify-between font-display text-sm font-bold">
                <span className="text-[#00ff87]">
                  {probEntries[0][0]} {probEntries[0][1]}%
                </span>
                <span className="text-amber-300">
                  {probEntries[1][0]} {probEntries[1][1]}%
                </span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="bg-gradient-to-r from-[#00e676] to-emerald-400 transition-all duration-500"
                  style={{ width: `${probEntries[0][1]}%` }}
                />
                <div
                  className="bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-500"
                  style={{ width: `${probEntries[1][1]}%` }}
                />
              </div>
            </div>
          )}

          {match.recentBalls && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
              <div className="mb-2.5 flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-slate-400">
                  Recent Balls
                </span>
                {match.partnership && (
                  <span className="font-mono text-[11px] text-slate-300">
                    P’ship: {match.partnership.runs} ({match.partnership.balls})
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {match.recentBalls.map((ball, idx) => (
                  <span
                    key={`${ball}-${idx}`}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border font-mono text-xs font-bold transition ${getBallBadgeStyle(
                      ball
                    )}`}
                  >
                    {ball}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Active Batters & Bowler Strip */}
      {scorecard && (
        <div className="relative mt-5 grid grid-cols-1 gap-3 border-t border-slate-800/80 pt-5 md:grid-cols-3">
          {scorecard.activeBatters?.map((bat) => (
            <div
              key={bat.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Zap
                    className={`h-3.5 w-3.5 ${
                      bat.onStrike ? 'text-[#00ff87]' : 'text-slate-600'
                    }`}
                  />
                  <span className="text-sm font-bold text-white">
                    {bat.name}
                    {bat.onStrike ? '*' : ''}
                  </span>
                </div>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                  {bat.onStrike ? 'STRIKE' : 'NON-STRIKE'}
                </span>
              </div>
              <div className="mt-2.5 flex items-baseline justify-between tabular-nums">
                <div>
                  <span className="font-display text-2xl font-bold text-white">{bat.runs}</span>
                  <span className="ml-1 font-mono text-xs text-slate-400">({bat.balls})</span>
                </div>
                <div className="flex gap-3 font-mono text-[11px] text-slate-300">
                  <span>4s: {bat.fours}</span>
                  <span>6s: {bat.sixes}</span>
                  <span className="text-[#00ff87]">SR {bat.sr}</span>
                </div>
              </div>
            </div>
          ))}

          {scorecard.activeBowler && (
            <div className="rounded-2xl border border-amber-500/25 bg-gradient-to-br from-amber-500/[0.06] to-slate-900/80 p-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-amber-400" />
                  <span className="text-sm font-bold text-white">
                    {scorecard.activeBowler.name}
                  </span>
                </div>
                <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                  BOWLING
                </span>
              </div>
              <div className="mt-2.5 flex items-baseline justify-between tabular-nums">
                <div>
                  <span className="font-display text-2xl font-bold text-white">
                    {scorecard.activeBowler.wickets}/{scorecard.activeBowler.runs}
                  </span>
                  <span className="ml-1 font-mono text-xs text-slate-400">
                    ({scorecard.activeBowler.overs} ov)
                  </span>
                </div>
                <div className="flex gap-3 font-mono text-[11px] text-slate-300">
                  <span>Dots: {scorecard.activeBowler.dots}</span>
                  <span className="text-amber-300">Econ {scorecard.activeBowler.economy}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
