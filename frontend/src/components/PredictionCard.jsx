import { Clock, Lock, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import SafeImage from './SafeImage';

const OPTIONS = [
  {
    id: '0-5',
    title: '0–5 runs',
    subtitle: 'Quiet over or a wicket',
  },
  {
    id: '6-10',
    title: '6–10 runs',
    subtitle: 'Steady singles and a boundary',
  },
  {
    id: '11+',
    title: '11+ runs',
    subtitle: 'Big over with boundaries',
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

  return (
    <section className="kb-surface overflow-hidden rounded-xl">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Calm Natural Controls */}
        <div className="p-6 sm:p-7 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#4ade80]">
                {currentMatch?.teamA?.name} vs {currentMatch?.teamB?.name} · Innings {targetInnings}, Over {targetOver}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                How many runs in Over {targetOver}?
              </h2>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#9aa6b2] tabular-nums">
              {isLocked ? (
                <>
                  <Lock className="h-4 w-4 text-[#ef4444]" />
                  <span className="font-medium text-[#ef4444]">Locked</span>
                </>
              ) : (
                <>
                  <Clock className="h-4 w-4 text-[#4ade80]" />
                  <span className="font-medium text-white">
                    {backendMode === 'live'
                      ? `Open until Over ${targetOver} begins`
                      : `Closes in 00:${String(lockSeconds).padStart(2, '0')}`}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Three clean selection choices */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {OPTIONS.map((opt) => {
              const isSelected = activePrediction?.option === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() =>
                    submitPrediction(opt.id, { innings: targetInnings, over: targetOver })
                  }
                  className={`flex flex-col items-start rounded-lg border p-4 text-left transition ${
                    isSelected
                      ? 'border-[#16a34a] bg-[#16a34a]/15 text-white'
                      : 'border-[#26303b] bg-[#1c242c]/60 text-[#e6edf3] hover:border-[#3d4b5c] hover:bg-[#1c242c]'
                  } ${isLocked ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-display text-base font-bold text-white">
                      {opt.title}
                    </span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        isSelected
                          ? 'border-[#16a34a] bg-[#16a34a] text-white'
                          : 'border-[#3d4b5c]'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#9aa6b2]">{opt.subtitle}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6b7785]">
            <span>One pick per over · Exact: 10 pts · Adjacent: 3 pts</span>
            {activePrediction && (
              <span className="font-medium text-[#4ade80]">
                Saved: {activePrediction.option} runs for {activePrediction.over} ({activePrediction.lockedAt})
              </span>
            )}
          </div>
        </div>

        {/* Right: Natural Cricket Photo Panel (desktop) */}
        <div className="relative hidden min-h-[220px] lg:col-span-4 lg:block">
          <SafeImage
            src="/images/bat-ball-turf.jpg"
            alt="Red leather cricket ball resting on a wooden cricket bat"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#161c22]/60 to-transparent" />
        </div>
      </div>
    </section>
  );
}
