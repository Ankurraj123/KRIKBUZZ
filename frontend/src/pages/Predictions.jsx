import { Link } from 'react-router-dom';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import PredictionCard from '../components/PredictionCard';

export default function Predictions() {
  const { userPoints, predictionHistory, leaderboard } = useApp();
  const currentUser = leaderboard.find((l) => l.isCurrentUser);
  const wonCount = predictionHistory.filter((h) => h.status === 'won').length;
  const resolvedCount = predictionHistory.filter((h) => h.status !== 'pending').length;
  const accuracy = resolvedCount ? Math.round((wonCount / resolvedCount) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Simple Page Header with Inline Summary Metrics */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#26303b] pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Over Predictions
          </h1>
          <p className="mt-1 text-sm text-[#9aa6b2]">
            Call the runs in the upcoming over. Exact hits earn 10 pts, adjacent ranges earn 3 pts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 tabular-nums">
          <div>
            <p className="text-[11px] text-[#6b7785]">Points</p>
            <p className="font-display text-xl font-bold text-white">
              {userPoints.toLocaleString()}
            </p>
          </div>
          <div className="h-8 w-px bg-[#26303b]" />
          <div>
            <p className="text-[11px] text-[#6b7785]">Rank</p>
            <p className="font-display text-xl font-bold text-white">
              {currentUser?.rank ? `#${currentUser.rank}` : '—'}
            </p>
          </div>
          <div className="h-8 w-px bg-[#26303b]" />
          <div>
            <p className="text-[11px] text-[#6b7785]">Accuracy</p>
            <p className="font-display text-xl font-bold text-[#4ade80]">{accuracy}%</p>
          </div>
        </div>
      </div>

      {/* Main Predictor */}
      <PredictionCard />

      {/* History Table */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">Your prediction history</h2>
          <Link to="/leaderboard" className="text-xs font-medium text-[#4ade80] hover:underline">
            View leaderboard →
          </Link>
        </div>

        <div className="kb-surface overflow-hidden rounded-lg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] text-left text-sm">
              <thead className="border-b border-[#26303b] text-xs font-medium text-[#6b7785]">
                <tr>
                  <th className="px-5 py-3">Match</th>
                  <th className="px-4 py-3">Over</th>
                  <th className="px-4 py-3">Your Pick</th>
                  <th className="px-4 py-3">Actual</th>
                  <th className="px-4 py-3">Result</th>
                  <th className="px-5 py-3 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#26303b]">
                {predictionHistory.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-sm text-[#9aa6b2]">
                      You haven’t made a prediction yet. Choose a runs range above before the next over begins.
                    </td>
                  </tr>
                ) : (
                  predictionHistory.map((item) => (
                    <tr key={item.id} className="hover:bg-[#192028]">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-white">{item.match}</p>
                        <p className="text-xs text-[#6b7785]">{item.time}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#9aa6b2] tabular-nums">{item.over}</td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-white tabular-nums">
                        {item.pick} runs
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#9aa6b2]">{item.actual}</td>
                      <td className="px-4 py-3.5">
                        {item.status === 'won' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4ade80]">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Won
                          </span>
                        )}
                        {item.status === 'lost' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9aa6b2]">
                            <XCircle className="h-3.5 w-3.5 text-[#ef4444]" /> Missed
                          </span>
                        )}
                        {item.status === 'pending' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400">
                            <Clock className="h-3.5 w-3.5" /> Pending
                          </span>
                        )}
                      </td>
                      <td
                        className={`px-5 py-3.5 text-right text-xs font-semibold tabular-nums ${
                          item.status === 'won'
                            ? 'text-[#4ade80]'
                            : item.status === 'pending'
                              ? 'text-amber-400'
                              : 'text-[#6b7785]'
                        }`}
                      >
                        {item.points}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
