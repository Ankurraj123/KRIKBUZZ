import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Radio,
  CalendarClock,
  CheckCircle2,
  Newspaper,
  Sparkles,
  Target,
  Clock,
  Flame,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FEATURED_NEWS, QUICK_LINKS } from '../data/demoMatches';
import MatchCard from '../components/MatchCard';

export default function Home() {
  const { matches, setSelectedMatchId, backendMode } = useApp();
  const [filter, setFilter] = useState('all');

  const featured = matches.find((m) => m.isFeatured) || matches[0];

  const filteredMatches = useMemo(() => {
    if (filter === 'all') return matches;
    return matches.filter((m) => m.category === filter);
  }, [matches, filter]);

  const liveMatches = filteredMatches.filter((m) => m.status === 'live');
  const upcomingMatches = filteredMatches.filter((m) => m.status === 'upcoming');
  const completedMatches = filteredMatches.filter((m) => m.status === 'completed');

  return (
    <div className="space-y-8">
      {/* Top Match Ticker Strip (Cricbuzz-inspired quick horizontal cards) */}
      <section aria-label="Live Match Ticker">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-widest text-slate-400">
            <span className="live-dot scale-75" />
            Match Ticker · Sample Data
          </h2>
          <Link
            to={`/match/${featured.id}`}
            className="text-xs font-semibold text-[#00e676] hover:underline"
          >
            Open Match Centre →
          </Link>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
          {matches.slice(0, 6).map((match) => (
            <MatchCard key={match.id} match={match} compact />
          ))}
        </div>
      </section>

      {/* Hero Featured Match Spotlight */}
      <section className="glass-panel relative overflow-hidden rounded-3xl border-[#00e676]/25 p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full bg-[#00e676]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-sky-500/10 blur-3xl"
        />

        <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#00e676]/35 bg-[#00e676]/10 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#00ff87]">
              <Flame className="h-3.5 w-3.5" />
              {backendMode === 'live' ? `Always-Live Match · ${featured.format}` : `Featured Demo Match · ${featured.format}`}
            </div>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {featured.teamA.flag} {featured.teamA.name} vs {featured.teamB.flag}{' '}
              {featured.teamB.name}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
              {featured.series} at {featured.venue}. Experience real-time simulated ball-by-ball
              commentary, AI match insights, over predictions, and fan discussions — all in one
              premium dark dashboard.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                to={`/match/${featured.id}`}
                onClick={() => setSelectedMatchId(featured.id)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#00e676] px-5 py-2.5 text-sm font-bold text-[#050811] transition hover:bg-[#00ff87] electric-glow"
              >
                <Radio className="h-4 w-4" />
                Enter Match Centre
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/predictions"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-[#00e676]/50 hover:text-[#00ff87]"
              >
                <Target className="h-4 w-4 text-[#00e676]" />
                Predict Next Over
              </Link>
              <Link
                to="/ask-ai"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-cyan-400/50 hover:text-cyan-300"
              >
                <Sparkles className="h-4 w-4 text-cyan-300" />
                Ask AI
              </Link>
            </div>
          </div>

          {/* Live Score Snapshot Box */}
          <div className="rounded-2xl border border-slate-700/70 bg-[#070c18]/90 p-5 lg:col-span-5">
            <div className="mb-3 flex items-center justify-between text-xs">
              <span className="font-mono font-bold uppercase text-[#00ff87]">
                ● Live Snapshot (Demo)
              </span>
              <span className="text-slate-400">{featured.inningsLabel}</span>
            </div>
            <div className="space-y-3">
              {[featured.teamB, featured.teamA].map((team) => (
                <div
                  key={team.shortName}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">{team.flag}</span>
                    <span className="font-display text-sm font-bold text-white">{team.name}</span>
                  </div>
                  <div className="text-right tabular-nums">
                    <span className="font-display text-lg font-extrabold text-white">
                      {team.score}
                    </span>
                    <span className="ml-1.5 font-mono text-xs text-slate-400">
                      ({team.overs})
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs font-semibold text-[#00ff87]">{featured.statusText}</p>
          </div>
        </div>
      </section>

      {/* Quick Category Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {QUICK_LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.filter)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                filter === item.filter
                  ? 'bg-[#00e676] text-[#050811] shadow-md shadow-emerald-500/20'
                  : 'border border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-600 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-slate-500">
          Showing {filteredMatches.length} demo fixture{filteredMatches.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Live Matches Section */}
      <section>
        <div className="mb-4 flex items-center gap-2.5">
          <Radio className="h-5 w-5 text-[#00e676]" />
          <h2 className="font-display text-xl font-bold text-white">Live Matches</h2>
          <span className="rounded-full bg-[#00e676]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#00ff87]">
            {liveMatches.length}
          </span>
        </div>
        {liveMatches.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
            No live demo matches under this filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {liveMatches.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Matches Section */}
      <section>
        <div className="mb-4 flex items-center gap-2.5">
          <CalendarClock className="h-5 w-5 text-sky-400" />
          <h2 className="font-display text-xl font-bold text-white">Upcoming Matches</h2>
          <span className="rounded-full bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-sky-300">
            {upcomingMatches.length}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {upcomingMatches.map((m) => (
            <MatchCard key={m.id} match={m} />
          ))}
        </div>
      </section>

      {/* Recently Completed Matches */}
      <section>
        <div className="mb-4 flex items-center gap-2.5">
          <CheckCircle2 className="h-5 w-5 text-amber-400" />
          <h2 className="font-display text-xl font-bold text-white">Recently Completed</h2>
          <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-300">
            {completedMatches.length}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {completedMatches.map((m) => (
            <MatchCard key={m.id} match={m} />
          ))}
        </div>
      </section>

      {/* Featured Cricket News */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Newspaper className="h-5 w-5 text-[#00e676]" />
            <h2 className="font-display text-xl font-bold text-white">Featured Cricket News</h2>
          </div>
          <span className="text-xs text-slate-500">Curated demo editorial</span>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Lead Story */}
          {FEATURED_NEWS.slice(0, 1).map((article) => (
            <article
              key={article.id}
              className={`glass-panel glass-panel-hover flex flex-col justify-between rounded-3xl bg-gradient-to-br p-6 lg:col-span-6 ${article.accent}`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#00e676]/20 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#00ff87]">
                    {article.tag}
                  </span>
                  <span className="text-[11px] text-slate-400">{article.category}</span>
                </div>
                <h3 className="mt-4 font-display text-xl font-bold leading-snug text-white sm:text-2xl">
                  {article.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{article.summary}</p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-400">
                <span>By {article.author}</span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {article.timeAgo} · {article.readTime}
                </span>
              </div>
            </article>
          ))}

          {/* Secondary Stories */}
          <div className="grid grid-cols-1 gap-4 lg:col-span-6">
            {FEATURED_NEWS.slice(1).map((article) => (
              <article
                key={article.id}
                className="glass-panel glass-panel-hover rounded-2xl p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-800 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-slate-300">
                    {article.category}
                  </span>
                  <span className="text-[11px] text-slate-500">{article.timeAgo}</span>
                </div>
                <h3 className="mt-2 font-display text-base font-bold text-white">
                  {article.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{article.summary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
