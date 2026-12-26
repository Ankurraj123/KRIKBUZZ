import { useState } from 'react';
import { MessageSquareText } from 'lucide-react';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'boundaries', label: '4s & 6s' },
  { id: 'wicket', label: 'Wickets' },
];

function badgeStyle(type) {
  switch (type) {
    case 'wicket':
      return 'bg-rose-500/20 text-rose-300 border-rose-500/50';
    case 'six':
      return 'bg-[#00e676]/20 text-[#00ff87] border-[#00e676]/60';
    case 'four':
      return 'bg-sky-500/20 text-sky-300 border-sky-500/50';
    case 'dot':
      return 'bg-slate-800 text-slate-400 border-slate-700';
    default:
      return 'bg-slate-900 text-slate-200 border-slate-700';
  }
}

export default function BallCommentary({ entries = [] }) {
  const [filter, setFilter] = useState('all');

  const filtered = entries.filter((item) => {
    if (filter === 'all') return true;
    if (filter === 'boundaries') return item.type === 'four' || item.type === 'six';
    return item.type === 'wicket';
  });

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageSquareText className="h-4 w-4 text-[#00e676]" />
          <h3 className="font-display text-base font-bold text-white">Ball-by-Ball Commentary</h3>
        </div>
        <div className="flex items-center gap-1.5 rounded-xl bg-slate-900/90 p-1">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                filter === f.id
                  ? 'bg-[#00e676] text-[#050811]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 py-10 text-center text-sm text-slate-400">
          No commentary entries match this filter yet.
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((item) => (
            <li
              key={item.id}
              className="flex gap-3.5 rounded-xl border border-slate-800/80 bg-slate-900/50 p-3.5 transition hover:border-slate-700"
            >
              <div className="flex shrink-0 flex-col items-center gap-1.5">
                <span className="font-mono text-xs font-semibold text-slate-400">
                  {item.over}
                </span>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full border font-mono text-xs font-bold ${badgeStyle(
                    item.type
                  )}`}
                >
                  {item.runs}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <span className="text-[11px] text-slate-500">{item.timestamp}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
