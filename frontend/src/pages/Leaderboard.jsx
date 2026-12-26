import { Trophy, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import LeaderboardTable from '../components/LeaderboardTable';

export default function Leaderboard() {
  const { leaderboard } = useApp();
  const me = leaderboard.find((l) => l.isCurrentUser);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 font-display text-2xl font-extrabold text-white sm:text-3xl">
            <Trophy className="h-7 w-7 text-amber-400" />
            Global Fan Leaderboard
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Top predictors competing across live demo series. Earn more points on the Predictions
            page!
          </p>
        </div>

        {me && (
          <div className="glass-panel flex items-center gap-3 rounded-2xl border-[#00e676]/35 px-4 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00e676] font-display text-sm font-extrabold text-[#050811]">
              #{me.rank}
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Your Ranking
              </p>
              <p className="flex items-center gap-1.5 font-display text-base font-bold text-white">
                {me.points.toLocaleString()} pts
                <TrendingUp className="h-4 w-4 text-[#00e676]" />
              </p>
            </div>
          </div>
        )}
      </div>

      <LeaderboardTable entries={leaderboard} />
    </div>
  );
}
