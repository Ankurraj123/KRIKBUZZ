import { Link } from 'react-router-dom';
import AIChat from '../components/AIChat';
import { useApp } from '../context/AppContext';
import TeamFlag from '../components/TeamFlag';

export default function AskAI() {
  const { matches, selectedMatchId } = useApp();
  const match = matches.find((m) => m.id === selectedMatchId) || matches[0];
  const battingTeam = match.currentInnings === 2 ? match.teamB : match.teamA;

  return (
    <div className="space-y-6">
      {/* Simple Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#26303b] pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Ask AI
          </h1>
          <p className="mt-1 text-sm text-[#9aa6b2]">
            Ask questions about the match score, top scorers, run rate, or partnerships.
          </p>
        </div>
        <Link
          to={`/match/${match.id}`}
          className="text-xs font-medium text-[#4ade80] hover:underline"
        >
          Back to Match Centre →
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        {/* Friendly Chat Interface */}
        <div className="xl:col-span-8">
          <AIChat />
        </div>

        {/* Simple Match Information Sidebar */}
        <aside className="xl:col-span-4">
          <div className="border-b border-[#26303b] pb-3">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[#9aa6b2]">
              Current Match
            </h2>
          </div>

          <div className="mt-4 flex items-center gap-2.5">
            <TeamFlag code={match.teamA.code} shortName={match.teamA.shortName} size="sm" />
            <span className="text-sm font-semibold text-white">{match.teamA.name}</span>
            <span className="text-xs text-[#6b7785]">vs</span>
            <TeamFlag code={match.teamB.code} shortName={match.teamB.shortName} size="sm" />
            <span className="text-sm font-semibold text-white">{match.teamB.name}</span>
          </div>
          <p className="mt-1 text-xs text-[#6b7785]">
            {match.format} · {match.venue}
          </p>

          <dl className="mt-4 divide-y divide-[#26303b] text-sm">
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#9aa6b2]">Score</dt>
              <dd className="font-semibold text-white tabular-nums">
                {battingTeam.score} ({battingTeam.overs} ov)
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#9aa6b2]">Run rate</dt>
              <dd className="font-semibold text-white tabular-nums">
                {battingTeam.crr || '0.00'}
              </dd>
            </div>
            {battingTeam.rrr && (
              <div className="flex items-center justify-between py-3">
                <dt className="text-[#9aa6b2]">Required rate</dt>
                <dd className="font-semibold text-amber-400 tabular-nums">{battingTeam.rrr}</dd>
              </div>
            )}
            {match.partnership && (
              <div className="flex items-center justify-between py-3">
                <dt className="text-[#9aa6b2]">Partnership</dt>
                <dd className="font-semibold text-white tabular-nums">
                  {match.partnership.runs} ({match.partnership.balls})
                </dd>
              </div>
            )}
          </dl>

          <p className="mt-4 text-xs leading-relaxed text-[#6b7785]">
            Answers are drawn from the stored scorecard and ball-by-ball records for the selected match.
          </p>
        </aside>
      </div>
    </div>
  );
}
