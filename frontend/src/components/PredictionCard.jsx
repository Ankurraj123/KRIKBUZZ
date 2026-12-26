import { Clock, Lock, Unlock, CheckCircle2, Flame } from 'lucide-react';
import { useApp } from '../context/AppContext';

const OPTIONS = [
  {
    id: '0-5',
    title: '0–5 Runs',
    subtitle: 'Tight bowling / possible wicket',
    multiplier: 'Exact: 10 pts · Adj: 3 pts',
    accent: 'from-sky-500/20 to-slate-900 border-sky-500/30',
  },
  {
    id: '6-10',
    title: '6–10 Runs',
    subtitle: 'Balanced over, smart rotation',
    multiplier: 'Exact: 10 pts · Adj: 3 pts',
    accent: 'from-emerald-500/20 to-slate-900 border-emerald-500/30',
  },
  {
    id: '11+',
    title: '11+ Runs',
    subtitle: 'Boundary barrage incoming',
    multiplier: 'Exact: 10 pts · Adj: 3 pts',
    accent: 'from-amber-500/20 to-slate-900 border-amber-500/30',
  },
];

export default function PredictionCard() {
  const {
    activePrediction,
    lockSeconds,
    predictionLocked,
    submitPrediction,
    backendMode,
    matches,
    selectedMatchId,
  } = useApp();

  const currentMatch = matches.find((m) => m.id === selectedMatchId) || matches[0];
  const targetOver = backendMode === 'live' ? (currentMatch?.currentOver || 1) + 1 : 18;
  const targetInnings = backendMode === 'live' ? currentMatch?.currentInnings || 1 : 2;
  const isLocked = backendMode === 'live' ? false : predictionLocked;

  const progressPct = Math.min(100, Math.round((lockSeconds / 45) * 100));

  return (
    <div className="glass-panel rounded-3xl border-slate-700/70 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#00e676]/15 px-3 py-1 font-mono text-[11px] font-bold uppercase text-[#00ff87]">
            <Flame className="h-3.5 w-3.5" />
            Upcoming Over · Inn {targetInnings}, Over {targetOver}
          </div>
          <h2 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
            How many runs in the next over?
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {backendMode === 'live'
              ? `${currentMatch?.teamA?.shortName} vs ${currentMatch?.teamB?.shortName} (${currentMatch?.id}). One prediction per user per over — locks automatically when Over ${targetOver} begins.`
              : 'Demo fallback match. Lock your pick before the timer hits zero.'}
          </p>
        </div>

        {/* Countdown Lock Box */}
        <div
          className={`flex min-w-[155px] flex-col rounded-2xl border px-4 py-3 ${
            isLocked
              ? 'border-rose-500/40 bg-rose-500/10'
              : 'border-[#00e676]/35 bg-[#00e676]/10'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider">
            <span className={isLocked ? 'text-rose-300' : 'text-[#00ff87]'}>
              {isLocked ? 'Locked' : backendMode === 'live' ? 'Open' : 'Closes in'}
            </span>
            {isLocked ? (
              <Lock className="h-3.5 w-3.5 text-rose-400" />
            ) : (
              <Unlock className="h-3.5 w-3.5 text-[#00ff87]" />
            )}
          </div>
          <div className="mt-1 flex items-center gap-1.5 font-mono text-xl font-bold tabular-nums text-white">
            <Clock className="h-5 w-5 text-slate-400" />
            {backendMode === 'live'
              ? `Ov ${targetOver}`
              : `00:${String(lockSeconds).padStart(2, '0')}`}
          </div>
          {backendMode !== 'live' && (
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full transition-all duration-1000 ${
                  isLocked ? 'bg-rose-400' : 'bg-[#00e676]'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Three Options */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {OPTIONS.map((opt) => {
          const isSelected = activePrediction?.option === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={isLocked}
              onClick={() => submitPrediction(opt.id, { innings: targetInnings, over: targetOver })}
              className={`relative flex flex-col items-start rounded-2xl border bg-gradient-to-br p-4 text-left transition ${
                opt.accent
              } ${
                isSelected
                  ? 'ring-2 ring-[#00ff87] border-[#00ff87]'
                  : 'hover:-translate-y-0.5 hover:border-[#00e676]/60'
              } ${isLocked ? 'cursor-not-allowed opacity-55' : 'cursor-pointer'}`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="font-display text-lg font-bold text-white">{opt.title}</span>
                {isSelected && <CheckCircle2 className="h-5 w-5 text-[#00ff87]" />}
              </div>
              <p className="mt-1 text-xs text-slate-300">{opt.subtitle}</p>
              <span className="mt-3 rounded-lg bg-black/35 px-2.5 py-1 font-mono text-[11px] font-bold text-[#00ff87]">
                Reward: {opt.multiplier}
              </span>
            </button>
          );
        })}
      </div>

      {activePrediction && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#00e676]/30 bg-[#00e676]/10 px-4 py-2.5 text-xs text-[#00ff87]">
          <span className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-4 w-4" />
            Your pick for {activePrediction.over}: <strong>{activePrediction.option} runs</strong>
          </span>
          <span className="font-mono text-[11px] text-emerald-200/80">
            Locked at {activePrediction.lockedAt} (Demo)
          </span>
        </div>
      )}
    </div>
  );
}
