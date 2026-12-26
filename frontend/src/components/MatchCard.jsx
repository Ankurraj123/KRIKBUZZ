import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Award } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function MatchCard({ match, compact = false }) {
  const { setSelectedMatchId } = useApp();

  const isLive = match.status === 'live';
  const isCompleted = match.status === 'completed';

  const statusBadge = isLive ? (
    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#00e676]/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#00ff87]">
      <span className="live-dot scale-75" />
      Live · Demo
    </span>
  ) : isCompleted ? (
    <span className="shrink-0 whitespace-nowrap rounded-full bg-slate-800 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-300">
      Result
    </span>
  ) : (
    <span className="shrink-0 whitespace-nowrap rounded-full bg-sky-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-300">
      Upcoming
    </span>
  );

  return (
    <Link
      to={`/match/${match.id}`}
      onClick={() => setSelectedMatchId(match.id)}
      className={`glass-panel glass-panel-hover group flex flex-col justify-between rounded-2xl p-4 ${
        compact ? 'min-w-[285px] max-w-[310px] shrink-0' : 'w-full'
      } ${isLive ? 'border-[#00e676]/25' : ''}`}
    >
      <div>
        {/* Header Row */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-300">
              {match.format}
            </span>
            <span className="truncate text-[11px] font-medium text-slate-400">
              {match.series}
            </span>
          </div>
          {statusBadge}
        </div>

        {/* Teams & Scores */}
        <div className="space-y-2.5">
          {[match.teamA, match.teamB].map((team, idx) => (
            <div key={idx} className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-900 text-base">
                  {team.flag}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{team.name}</p>
                  {compact ? null : (
                    <p className="text-[10px] font-medium text-slate-500">{team.shortName}</p>
                  )}
                </div>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <p
                  className={`font-display text-sm font-bold ${
                    team.score && team.score !== '—' && team.score !== 'Yet to bat'
                      ? 'text-white'
                      : 'text-slate-500'
                  }`}
                >
                  {team.score}
                </p>
                {team.overs && team.overs !== '—' && team.overs !== '0.0' && (
                  <p className="font-mono text-[10px] text-slate-400">({team.overs} ov)</p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Status Text */}
        <p
          className={`mt-3 text-xs font-medium leading-snug ${
            isLive
              ? 'text-[#00ff87]'
              : isCompleted
                ? 'text-amber-300'
                : 'text-sky-300'
          }`}
        >
          {match.statusText}
        </p>

        {match.playerOfMatch && !compact && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-slate-900/90 px-2.5 py-1 text-[11px] text-slate-300">
            <Award className="h-3.5 w-3.5 text-amber-400" />
            <span>POM: {match.playerOfMatch}</span>
          </div>
        )}
      </div>

      {/* Footer CTA */}
      <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-[11px] text-slate-400">
        <span className="flex min-w-0 items-center gap-1 truncate">
          {match.status === 'upcoming' ? (
            <Calendar className="h-3 w-3 shrink-0 text-sky-400" />
          ) : (
            <MapPin className="h-3 w-3 shrink-0 text-slate-500" />
          )}
          <span className="truncate">
            {match.status === 'upcoming' ? match.dateLabel : match.venue}
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#00e676] transition group-hover:translate-x-0.5">
          {isLive ? 'Match Centre' : 'Details'}
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
