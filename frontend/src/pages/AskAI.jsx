import { Sparkles, Cpu, Database, Zap } from 'lucide-react';
import AIChat from '../components/AIChat';
import { useApp } from '../context/AppContext';

export default function AskAI() {
  const { matches, selectedMatchId } = useApp();
  const match = matches.find((m) => m.id === selectedMatchId) || matches[0];
  const battingTeam = match.currentInnings === 2 ? match.teamB : match.teamA;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2.5 font-display text-2xl font-extrabold text-white sm:text-3xl">
          <Sparkles className="h-7 w-7 text-[#00e676]" />
          Ask the Match — AI Assistant
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Query live demo stats, run rates, wickets, and partnerships. Structured for Google Gemini
          API integration.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <AIChat />
        </div>

        <aside className="space-y-4 xl:col-span-4">
          <div className="glass-panel rounded-3xl p-5">
            <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-bold text-white">
              <Database className="h-4 w-4 text-[#00e676]" />
              Active Context Feed
            </h2>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between rounded-xl bg-slate-900/70 px-3 py-2">
                <span className="text-slate-400">Fixture</span>
                <span className="font-semibold text-white">
                  {match.teamA.shortName} vs {match.teamB.shortName}
                </span>
              </div>
              <div className="flex justify-between rounded-xl bg-slate-900/70 px-3 py-2">
                <span className="text-slate-400">Current Score</span>
                <span className="font-mono font-bold text-[#00ff87]">
                  {battingTeam.score} ({battingTeam.overs})
                </span>
              </div>
              <div className="flex justify-between rounded-xl bg-slate-900/70 px-3 py-2">
                <span className="text-slate-400">Current Run Rate</span>
                <span className="font-mono font-semibold text-white">{battingTeam.crr}</span>
              </div>
              {match.partnership && (
                <div className="flex justify-between rounded-xl bg-slate-900/70 px-3 py-2">
                  <span className="text-slate-400">Partnership</span>
                  <span className="font-mono font-semibold text-white">
                    {match.partnership.runs} ({match.partnership.balls})
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-5">
            <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-bold text-white">
              <Cpu className="h-4 w-4 text-cyan-300" />
              Backend Integration Ready
            </h2>
            <p className="text-xs leading-relaxed text-slate-400">
              In production, questions route through{' '}
              <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-[#00ff87]">
                cricketApi.askMatchAI()
              </code>{' '}
              in <code className="text-slate-300">src/services/api.js</code> to an Express
              endpoint powered by Gemini with grounded match JSON context.
            </p>
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-300">
              <Zap className="h-3.5 w-3.5 shrink-0" />
              <span>Demo engine responds instantly using live client state</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
