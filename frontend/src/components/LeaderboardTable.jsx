import { Trophy, Flame, Medal } from 'lucide-react';

export default function LeaderboardTable({ entries = [] }) {
  const topThree = entries.slice(0, 3);
  // Display podium order: #2 (left), #1 (center), #3 (right)
  const podiumOrder = [topThree[1], topThree[0], topThree[2]].filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Top 3 Podium */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
        {podiumOrder.map((player) => {
          const isFirst = player.rank === 1;
          const isSecond = player.rank === 2;
          const ringColor = isFirst
            ? 'border-amber-400/60 bg-gradient-to-b from-amber-500/20 via-[#0d1426] to-[#090e1c]'
            : isSecond
              ? 'border-slate-300/40 bg-gradient-to-b from-slate-400/15 via-[#0d1426] to-[#090e1c]'
              : 'border-orange-500/40 bg-gradient-to-b from-orange-500/15 via-[#0d1426] to-[#090e1c]';
          const badgeColor = isFirst
            ? 'bg-amber-400 text-[#050811]'
            : isSecond
              ? 'bg-slate-300 text-[#050811]'
              : 'bg-orange-400 text-[#050811]';

          return (
            <div
              key={player.id}
              className={`relative flex flex-col items-center rounded-3xl border p-6 text-center transition hover:-translate-y-1 ${ringColor} ${
                isFirst ? 'md:order-2 md:py-8 shadow-xl shadow-amber-500/10' : isSecond ? 'md:order-1' : 'md:order-3'
              }`}
            >
              <span
                className={`mb-3 inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-xs font-extrabold ${badgeColor}`}
              >
                {isFirst ? <Trophy className="h-3.5 w-3.5" /> : <Medal className="h-3.5 w-3.5" />}
                #{player.rank}
              </span>
              <div
                className={`flex items-center justify-center rounded-2xl border-2 border-white/20 bg-slate-900 font-display font-bold text-white shadow-lg ${
                  isFirst ? 'h-16 w-16 text-xl' : 'h-14 w-14 text-lg'
                }`}
              >
                {player.avatar}
              </div>
              <h3 className="mt-3 font-display text-base font-bold text-white">
                {player.username}
              </h3>
              <p className="text-xs text-slate-400">
                {player.city} · {player.badge}
              </p>
              <p className="mt-3 font-display text-2xl font-extrabold tabular-nums text-[#00ff87]">
                {player.points.toLocaleString()} <span className="text-xs font-medium text-slate-400">pts</span>
              </p>
              <div className="mt-2 flex items-center gap-3 font-mono text-[11px] text-slate-300">
                <span>Acc: {player.accuracy}</span>
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <Flame className="h-3 w-3" /> {player.streak}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Rankings Table */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-900/80 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Rank</th>
                <th className="px-5 py-3.5">Fan</th>
                <th className="px-5 py-3.5">Tier</th>
                <th className="px-5 py-3.5 text-right">Accuracy</th>
                <th className="px-5 py-3.5 text-right">Streak</th>
                <th className="px-5 py-3.5 text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {entries.map((row) => (
                <tr
                  key={row.id}
                  className={`transition ${
                    row.isCurrentUser
                      ? 'bg-[#00e676]/10 hover:bg-[#00e676]/15'
                      : 'hover:bg-slate-800/40'
                  }`}
                >
                  <td className="px-5 py-3.5 font-mono text-xs font-bold tabular-nums">
                    <span
                      className={
                        row.rank <= 3
                          ? 'text-amber-300'
                          : row.isCurrentUser
                            ? 'text-[#00ff87]'
                            : 'text-slate-400'
                      }
                    >
                      #{row.rank}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                          row.isCurrentUser
                            ? 'bg-[#00e676] text-[#050811]'
                            : 'bg-slate-800 text-slate-200'
                        }`}
                      >
                        {row.avatar}
                      </div>
                      <div>
                        <p className="font-semibold text-white">
                          {row.username}
                          {row.isCurrentUser && (
                            <span className="ml-2 rounded bg-[#00e676]/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#00ff87]">
                              YOU
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-slate-400">{row.city}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                      {row.badge}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-xs text-slate-300 tabular-nums">
                    {row.accuracy}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-xs text-amber-300 tabular-nums">
                    {row.streak > 0 ? `🔥 ${row.streak}` : '—'}
                  </td>
                  <td className="px-5 py-3.5 text-right font-display text-sm font-bold text-[#00ff87] tabular-nums">
                    {row.points.toLocaleString()}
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
