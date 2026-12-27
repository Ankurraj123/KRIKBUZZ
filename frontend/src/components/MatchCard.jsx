import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import TeamFlag from './TeamFlag';

export default function MatchCard({ match, compact = false }) {
  const { setSelectedMatchId } = useApp();

  const isLive = match.status === 'live';
  const isCompleted = match.status === 'completed';

  return (
    <Link
      to={`/match/${match.id}`}
      onClick={() => setSelectedMatchId(match.id)}
      className={`kb-surface kb-surface-hover group flex flex-col justify-between rounded-lg p-4 ${
        compact ? 'min-w-[270px] max-w-[295px] shrink-0' : 'w-full'
      }`}
    >
      <div>
        {/* Series & Status Row */}
        <div className="mb-3 flex items-center justify-between gap-2 text-[11px]">
          <span className="truncate text-[#9aa6b2]">
            {match.format} · {match.series.replace(/\s*\(Sample\)/i, '')}
          </span>
          {isLive ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#ef4444]">
              <span className="live-dot" />
              Live
            </span>
          ) : isCompleted ? (
            <span className="shrink-0 font-medium text-[#9aa6b2]">Result</span>
          ) : (
            <span className="shrink-0 font-medium text-sky-400">Upcoming</span>
          )}
        </div>

        {/* Team Scores */}
        <div className="space-y-2">
          {[match.teamA, match.teamB].map((team, idx) => (
            <div key={idx} className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <TeamFlag code={team.code} shortName={team.shortName} size="sm" />
                <span className="truncate text-sm font-medium text-[#e6edf3]">
                  {compact ? team.shortName : team.name}
                </span>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <span
                  className={`text-sm font-semibold ${
                    team.score && team.score !== '—' && team.score !== 'Yet to bat'
                      ? 'text-white'
                      : 'text-[#6b7785]'
                  }`}
                >
                  {team.score}
                </span>
                {team.overs && team.overs !== '—' && team.overs !== '0.0' && (
                  <span className="ml-1.5 text-xs text-[#6b7785]">({team.overs})</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Status Note */}
        <p
          className={`mt-3 text-xs leading-snug ${
            isLive
              ? 'font-medium text-[#4ade80]'
              : isCompleted
                ? 'text-amber-400/90'
                : 'text-[#9aa6b2]'
          }`}
        >
          {match.statusText.replace(/^DEMO LIVE\s*·\s*/i, '').replace(/^LIVE\s*·\s*/i, '')}
        </p>
      </div>

      {/* Subtle Footer */}
      {!compact && (
        <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-[#26303b] pt-2.5 text-[11px] text-[#6b7785]">
          <span className="min-w-0 truncate">
            {match.status === 'upcoming' ? match.dateLabel : match.venue}
          </span>
          <span className="shrink-0 whitespace-nowrap font-medium text-[#9aa6b2] transition group-hover:text-[#4ade80]">
            {isLive ? 'Match Centre →' : 'Scorecard →'}
          </span>
        </div>
      )}
    </Link>
  );
}
