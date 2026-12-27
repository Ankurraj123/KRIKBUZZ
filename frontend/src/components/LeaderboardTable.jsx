export default function LeaderboardTable({ entries = [] }) {
  const topThree = entries.slice(0, 3);
  const podiumOrder = [topThree[1], topThree[0], topThree[2]].filter(Boolean);

  return (
    <div className="space-y-8">
      {/* Top 3 Highlight — Clean Accent Bars, No Heavy Cards */}
      {podiumOrder.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
          {podiumOrder.map((player) => {
            const isFirst = player.rank === 1;
            const isSecond = player.rank === 2;
            const accentBorder = isFirst
              ? 'border-t-2 border-t-amber-400'
              : isSecond
                ? 'border-t-2 border-t-slate-300'
                : 'border-t-2 border-t-orange-400';
            const rankText = isFirst
              ? 'text-amber-400'
              : isSecond
                ? 'text-slate-300'
                : 'text-orange-400';

            return (
              <div
                key={player.id}
                className={`kb-surface flex flex-col items-center rounded-lg px-5 py-6 text-center ${accentBorder} ${
                  isFirst ? 'md:order-2 md:py-8' : isSecond ? 'md:order-1' : 'md:order-3'
                }`}
              >
                <span className={`text-xs font-bold uppercase tracking-wide ${rankText}`}>
                  #{player.rank}
                </span>
                <div
                  className={`mt-3 flex items-center justify-center rounded-full bg-[#1c242c] font-display font-bold text-white ${
                    isFirst ? 'h-14 w-14 text-lg' : 'h-12 w-12 text-base'
                  }`}
                >
                  {player.avatar}
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-white">
                  {player.username}
                </h3>
                <p className="text-xs text-[#9aa6b2]">{player.city}</p>
                <p className="mt-3 font-display text-2xl font-bold tabular-nums text-white">
                  {player.points.toLocaleString()}
                  <span className="ml-1 text-xs font-normal text-[#9aa6b2]">pts</span>
                </p>
                <p className="mt-1 text-xs text-[#6b7785] tabular-nums">
                  {player.accuracy} accuracy · {player.streak} streak
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Rankings Table */}
      <div className="kb-surface overflow-hidden rounded-lg">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[580px] text-left text-sm">
            <thead className="border-b border-[#26303b] text-xs font-medium text-[#6b7785]">
              <tr>
                <th className="px-5 py-3">Rank</th>
                <th className="px-5 py-3">Player</th>
                <th className="px-5 py-3">Tier</th>
                <th className="px-5 py-3 text-right">Accuracy</th>
                <th className="px-5 py-3 text-right">Streak</th>
                <th className="px-5 py-3 text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#26303b]">
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-[#9aa6b2]">
                    No rankings recorded yet. Submit a prediction to appear on the leaderboard.
                  </td>
                </tr>
              ) : (
                entries.map((row) => (
                  <tr
                    key={row.id}
                    className={
                      row.isCurrentUser ? 'bg-[#16a34a]/10' : 'hover:bg-[#192028]'
                    }
                  >
                    <td className="px-5 py-3.5 text-xs font-semibold tabular-nums text-[#9aa6b2]">
                      <span
                        className={
                          row.rank === 1
                            ? 'text-amber-400'
                            : row.isCurrentUser
                              ? 'text-[#4ade80]'
                              : ''
                        }
                      >
                        #{row.rank}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                            row.isCurrentUser
                              ? 'bg-[#16a34a] text-white'
                              : 'bg-[#1c242c] text-[#cbd5e1]'
                          }`}
                        >
                          {row.avatar}
                        </div>
                        <div>
                          <p className="font-medium text-white">
                            {row.username}
                            {row.isCurrentUser && (
                              <span className="ml-2 text-xs font-medium text-[#4ade80]">(you)</span>
                            )}
                          </p>
                          <p className="text-xs text-[#6b7785]">{row.city}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#9aa6b2]">{row.badge}</td>
                    <td className="px-5 py-3.5 text-right text-xs text-[#9aa6b2] tabular-nums">
                      {row.accuracy}
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs text-[#9aa6b2] tabular-nums">
                      {row.streak}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-white tabular-nums">
                      {row.points.toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
