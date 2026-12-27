import { MapPin } from 'lucide-react';
import TeamFlag from './TeamFlag';
import SafeImage from './SafeImage';

export default function LiveScoreboard({ match, scorecard }) {
  const isLive = match.status === 'live';
  const battingTeam = match.currentInnings === 2 ? match.teamB : match.teamA;
  const bowlingTeam = match.currentInnings === 2 ? match.teamA : match.teamB;
  const cleanStatus = (match.statusText || '')
    .replace(/^DEMO LIVE\s*·\s*/i, '')
    .replace(/^LIVE\s*·\s*/i, '');

  return (
    <section className="overflow-hidden rounded-xl border border-[#26303b] bg-[#161c22]">
      {/* Stadium Match Banner (no floating card over photo) */}
      <div className="hero-banner relative overflow-hidden">
        <SafeImage
          src="/images/stadium-night.jpg"
          fallbackSrc="/images/stadium-sunset.jpg"
          alt={`${match.teamA.name} vs ${match.teamB.name} stadium`}
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#161c22] via-[#101418]/80 to-[#101418]/60"
        />

        <div className="relative p-5 sm:p-7">
          {/* Meta row */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
            <div className="flex flex-wrap items-center gap-2.5">
              {isLive ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                  <span className="live-dot" />
                  {match.alwaysLive ? 'Live' : 'Live'}
                </span>
              ) : (
                <span className="font-medium capitalize text-slate-300">{match.status}</span>
              )}
              <span>·</span>
              <span>{match.format}</span>
              {match.inningsLabel && (
                <>
                  <span>·</span>
                  <span>{match.inningsLabel}</span>
                </>
              )}
              <span>·</span>
              <span>{match.series.replace(/\s*\(Sample\)/i, '')}</span>
            </div>
            <span className="inline-flex items-center gap-1 text-slate-300">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              {match.venue}
            </span>
          </div>

          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {match.teamA.name} vs {match.teamB.name}
          </h1>

          {/* Clean Side-by-Side Scores */}
          <div className="mt-6 grid grid-cols-1 gap-4 border-y border-white/15 py-4 sm:grid-cols-2 sm:gap-8">
            {[battingTeam, bowlingTeam].map((team, idx) => (
              <div
                key={team.shortName}
                className={`flex items-center justify-between gap-4 ${
                  idx === 1 ? 'sm:border-l sm:border-white/15 sm:pl-8' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <TeamFlag code={team.code} shortName={team.shortName} size="lg" />
                  <div>
                    <p className="font-display text-base font-bold text-white sm:text-lg">
                      {team.name}
                    </p>
                    <div className="mt-0.5 flex flex-wrap gap-3 text-xs text-slate-300">
                      {team.crr && team.crr !== '—' && <span>CRR {team.crr}</span>}
                      {team.rrr && <span className="text-amber-300">RRR {team.rrr}</span>}
                      {team.target && <span>Target {team.target}</span>}
                    </div>
                  </div>
                </div>
                <div className="text-right tabular-nums">
                  <p className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    {team.score}
                  </p>
                  {team.overs && team.overs !== '—' && team.overs !== '0.0' && (
                    <p className="text-xs text-slate-300">{team.overs} ov</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="font-medium text-[#4ade80]">{cleanStatus}</p>
            {match.toss && <p className="text-slate-300">{match.toss}</p>}
          </div>
        </div>
      </div>

      {/* Active Batters & Bowler Strip — Flat Hairline Row */}
      {scorecard && (
        <div className="grid grid-cols-1 divide-y divide-[#26303b] border-t border-[#26303b] md:grid-cols-3 md:divide-x md:divide-y-0">
          {scorecard.activeBatters?.slice(0, 2).map((bat) => (
            <div key={bat.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <SafeImage
                  src={bat.onStrike ? '/images/action-batter.jpg' : '/images/team-india.jpg'}
                  alt={bat.name}
                  className="h-9 w-9 shrink-0 rounded-full object-cover object-top"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {bat.name}
                    {bat.onStrike && <span className="ml-1 text-[#4ade80]">*</span>}
                  </p>
                  <p className="mt-0.5 text-xs text-[#9aa6b2] tabular-nums">
                    {bat.fours}×4 · {bat.sixes}×6 · SR {bat.sr}
                  </p>
                </div>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <span className="text-lg font-bold text-white">{bat.runs}</span>
                <span className="ml-1 text-xs text-[#6b7785]">({bat.balls})</span>
              </div>
            </div>
          ))}

          {scorecard.activeBowler && (
            <div className="flex items-center justify-between gap-3 px-5 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <SafeImage
                  src="/images/action-bowler.jpg"
                  alt={scorecard.activeBowler.name}
                  className="h-9 w-9 shrink-0 rounded-full object-cover object-top"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {scorecard.activeBowler.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#9aa6b2] tabular-nums">
                    Bowling · Econ {scorecard.activeBowler.economy}
                  </p>
                </div>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <span className="text-lg font-bold text-white">
                  {scorecard.activeBowler.wickets}/{scorecard.activeBowler.runs}
                </span>
                <span className="ml-1 text-xs text-[#6b7785]">
                  ({scorecard.activeBowler.overs})
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
