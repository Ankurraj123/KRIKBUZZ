import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import LeaderboardTable from '../components/LeaderboardTable';
import SafeImage from '../components/SafeImage';

const TIME_FILTERS = [
  { id: 'all', label: 'All Time' },
  { id: 'month', label: 'This Month' },
  { id: 'week', label: 'This Week' },
];

export default function Leaderboard() {
  const { leaderboard } = useApp();
  const [period, setPeriod] = useState('all');
  const me = leaderboard.find((l) => l.isCurrentUser);

  const filteredEntries = useMemo(() => {
    if (period === 'all') return leaderboard;
    const factor = period === 'month' ? 0.65 : 0.35;
    return leaderboard
      .map((entry) => ({
        ...entry,
        points: Math.max(0, Math.round(entry.points * factor)),
      }))
      .sort((a, b) => b.points - a.points)
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }));
  }, [leaderboard, period]);

  return (
    <div className="space-y-8">
      {/* Editorial Trophy Banner */}
      <section className="hero-banner relative overflow-hidden rounded-xl border border-[#26303b] bg-[#161c22]">
        <SafeImage
          src="/images/trophy-day.jpg"
          fallbackSrc="/images/stadium-sunset.jpg"
          alt="Cricket championship trophy on pitch"
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-40"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0d1116]/95 via-[#0d1116]/85 to-[#0d1116]/30"
        />

        <div className="relative flex flex-wrap items-end justify-between gap-6 p-6 sm:p-8">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Fan Leaderboard
            </h1>
            <p className="mt-1.5 max-w-md text-sm text-slate-300">
              See who reads the game best. Earn points with every accurate over prediction.
            </p>
          </div>

          {me && (
            <div className="text-left sm:text-right tabular-nums">
              <p className="text-xs text-slate-300">Your standing</p>
              <p className="mt-0.5 font-display text-2xl font-bold text-white">
                #{me.rank}{' '}
                <span className="text-base font-medium text-[#4ade80]">
                  · {me.points.toLocaleString()} pts
                </span>
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Period Underline Tabs */}
      <div className="flex items-center justify-between border-b border-[#26303b]">
        <div className="flex items-center gap-6">
          {TIME_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setPeriod(f.id)}
              className={`border-b-2 pb-2.5 text-sm font-medium transition ${
                period === f.id
                  ? 'border-[#16a34a] text-white'
                  : 'border-transparent text-[#9aa6b2] hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <span className="pb-2.5 text-xs text-[#6b7785]">{filteredEntries.length} players</span>
      </div>

      <LeaderboardTable entries={filteredEntries} />
    </div>
  );
}
