import { Target, Trophy, Zap, History, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import PredictionCard from '../components/PredictionCard';

export default function Predictions() {
  const { userPoints, predictionHistory, leaderboard } = useApp();
  const currentUser = leaderboard.find((l) => l.isCurrentUser);
  const wonCount = predictionHistory.filter((h) => h.status === 'won').length;
  const resolvedCount = predictionHistory.filter((h) => h.status !== 'pending').length;
  const accuracy = resolvedCount ? Math.round((wonCount / resolvedCount) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
          Over Predictions
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Predict runs in the upcoming over to stack demo points and rise on the global board.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass-panel flex items-center gap-4 rounded-2xl p-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#00e676]/15 text-[#00ff87]">
            <Zap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Total Points</p>
            <p className="font-display text-2xl font-extrabold text-white tabular-nums">
              {userPoints.toLocaleString()}
            </p>
          </div>
        </div>
        <div className="glass-panel flex items-center gap-4 rounded-2xl p-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Global Rank</p>
            <p className="font-display text-2xl font-extrabold text-white tabular-nums">
              #{currentUser?.rank || '—'}
            </p>
          </div>
        </div>
        <div className="glass-panel flex items-center gap-4 rounded-2xl p-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
            <Target className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Recent Accuracy</p>
            <p className="font-display text-2xl font-extrabold text-white tabular-nums">
              {accuracy}%
            </p>
          </div>
        </div>
      </div>

      {/* Active Predictor */}
      <PredictionCard />

      {/* History Table */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="flex items-center gap-2 border-b border-slate-800 px-5 py-4">
          <History className="h-4 w-4 text-[#00e676]" />
          <h2 className="font-display text-base font-bold text-white">Prediction History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[580px] text-left text-sm">
            <thead className="bg-slate-900/80 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3">Match</th>
                <th className="px-4 py-3">Over</th>
                <th className="px-4 py-3">Your Pick</th>
                <th className="px-4 py-3">Actual</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {predictionHistory.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/30">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-white">{item.match}</p>
                    <p className="text-[11px] text-slate-500">{item.time}</p>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-300">{item.over}</td>
                  <td className="px-4 py-3.5">
                    <span className="rounded-lg bg-slate-800 px-2.5 py-1 font-mono text-xs font-bold text-white">
                      {item.pick}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-300">{item.actual}</td>
                  <td className="px-4 py-3.5">
                    {item.status === 'won' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#00e676]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#00ff87]">
                        <CheckCircle2 className="h-3 w-3" /> Won
                      </span>
                    )}
                    {item.status === 'lost' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-rose-300">
                        <XCircle className="h-3 w-3" /> Missed
                      </span>
                    )}
                    {item.status === 'pending' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                        <Clock className="h-3 w-3" /> Pending
                      </span>
                    )}
                  </td>
                  <td
                    className={`px-5 py-3.5 text-right font-mono text-xs font-bold tabular-nums ${
                      item.status === 'won'
                        ? 'text-[#00ff87]'
                        : item.status === 'pending'
                          ? 'text-amber-300'
                          : 'text-slate-500'
                    }`}
                  >
                    {item.points}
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
