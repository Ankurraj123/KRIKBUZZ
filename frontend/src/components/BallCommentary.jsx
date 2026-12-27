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
      return 'bg-[#dc2626]/20 text-[#f87171] border-[#dc2626]/50';
    case 'six':
      return 'bg-[#16a34a]/20 text-[#4ade80] border-[#16a34a]/50';
    case 'four':
      return 'bg-[#0284c7]/20 text-[#38bdf8] border-[#0284c7]/50';
    case 'dot':
      return 'bg-[#1c242c] text-[#9aa6b2] border-[#34404d]';
    default:
      return 'bg-[#1c242c] text-[#e6edf3] border-[#34404d]';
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
    <div className="kb-surface rounded-lg p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageSquareText className="h-4 w-4 text-[#4ade80]" />
          <h3 className="font-display text-sm font-bold text-white">Ball-by-Ball Commentary</h3>
        </div>
        <div className="flex items-center gap-1 rounded-md bg-[#101418] p-1">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded px-2.5 py-1 text-xs font-medium transition ${
                filter === f.id
                  ? 'bg-[#16a34a] text-white'
                  : 'text-[#9aa6b2] hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#26303b] py-10 text-center text-sm text-[#9aa6b2]">
          No commentary entries match this filter yet.
        </div>
      ) : (
        <ul className="space-y-2.5">
          {filtered.map((item) => (
            <li
              key={item.id}
              className="flex gap-3.5 rounded-lg border border-[#26303b] bg-[#101418]/70 p-3.5 transition hover:border-[#3a4756]"
            >
              <div className="flex w-10 shrink-0 flex-col items-center gap-1.5 tabular-nums">
                <span className="text-xs font-semibold text-[#9aa6b2]">
                  {item.over}
                </span>
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold ${badgeStyle(
                    item.type
                  )}`}
                >
                  {item.runs}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <span className="text-[11px] text-[#6b7785]">{item.timestamp}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#b6c2cf]">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
