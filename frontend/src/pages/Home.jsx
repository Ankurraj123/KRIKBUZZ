import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DEMO_MATCHES,
  FEATURED_NEWS,
  FEATURED_HIGHLIGHTS,
  FEATURED_TOURNAMENTS,
  QUICK_LINKS,
} from '../data/demoMatches';
import MatchCard from '../components/MatchCard';
import TeamFlag from '../components/TeamFlag';
import SafeImage from '../components/SafeImage';

export default function Home() {
  const { matches, setSelectedMatchId } = useApp();
  const [filter, setFilter] = useState('all');

  const featured = matches.find((m) => m.isFeatured) || matches[0];

  const filteredMatches = useMemo(() => {
    if (filter === 'all') return matches;
    return matches.filter((m) => m.category === filter);
  }, [matches, filter]);

  const liveMatches = filteredMatches.filter((m) => m.status === 'live');
  const completedMatches = filteredMatches.filter((m) => m.status === 'completed');

  const upcomingMatches =
    matches.filter((m) => m.status === 'upcoming').length > 0
      ? matches.filter((m) => m.status === 'upcoming').slice(0, 4)
      : DEMO_MATCHES.filter((m) => m.status === 'upcoming').slice(0, 4);

  const leadStory = FEATURED_NEWS[0];
  const secondaryStories = FEATURED_NEWS.slice(1);
  const cleanStatus = (text = '') =>
    text.replace(/^DEMO LIVE\s*·\s*/i, '').replace(/^LIVE\s*·\s*/i, '');

  return (
    <div className="space-y-10">
      {/* Live Scores Strip */}
      <section aria-label="Live Matches Ticker">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[#9aa6b2]">
            Scores
          </h2>
          <Link
            to={`/match/${featured.id}`}
            onClick={() => setSelectedMatchId(featured.id)}
            className="text-xs font-medium text-[#4ade80] hover:underline"
          >
            All live scores →
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
          {matches.slice(0, 6).map((match) => (
            <MatchCard key={match.id} match={match} compact />
          ))}
        </div>
      </section>

      {/* Featured Live Match Editorial Hero */}
      <section className="hero-banner relative overflow-hidden rounded-xl border border-[#26303b] bg-[#161c22]">
        <SafeImage
          src="/images/stadium-night.jpg"
          fallbackSrc="/images/stadium-sunset.jpg"
          alt={`${featured.teamA.name} vs ${featured.teamB.name} under stadium lights`}
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Natural editorial scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0d1116] via-[#0d1116]/75 to-[#0d1116]/35 md:bg-gradient-to-r md:from-[#0d1116]/95 md:via-[#0d1116]/82 md:to-[#0d1116]/35"
        />

        <div className="relative flex flex-col justify-between gap-8 p-6 sm:p-8 lg:flex-row lg:items-end lg:p-10">
          {/* Left: Headline & Scoreboard */}
          <div className="max-w-xl">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <span className="live-dot" />
                Live
              </span>
              <span className="text-slate-400">·</span>
              <span>{featured.format}</span>
              <span className="text-slate-400">·</span>
              <span>{featured.venue}</span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {featured.teamA.name} vs {featured.teamB.name}
            </h1>

            {/* Clean inline scores without nested card boxes */}
            <div className="mt-6 divide-y divide-white/15 border-y border-white/15">
              {[featured.teamA, featured.teamB].map((team) => (
                <div
                  key={team.shortName}
                  className="flex items-center justify-between gap-6 py-3"
                >
                  <div className="flex items-center gap-3">
                    <TeamFlag code={team.code} shortName={team.shortName} size="md" />
                    <div>
                      <p className="text-base font-semibold text-white">{team.name}</p>
                      {team.crr && team.crr !== '—' && (
                        <p className="text-xs text-slate-300">CRR {team.crr}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <span className="font-display text-2xl font-bold text-white sm:text-3xl">
                      {team.score}
                    </span>
                    {team.overs && team.overs !== '—' && team.overs !== '0.0' && (
                      <span className="ml-2 text-xs text-slate-300">({team.overs} ov)</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-4 text-sm font-medium text-[#4ade80]">
              {cleanStatus(featured.statusText)}
            </p>
          </div>

          {/* Right: Clear Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/match/${featured.id}`}
              onClick={() => setSelectedMatchId(featured.id)}
              className="inline-flex items-center gap-2 rounded-md bg-[#16a34a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#15803d]"
            >
              <Play className="h-4 w-4 fill-current" />
              Follow Live
            </Link>
            <Link
              to="/predictions"
              className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-black/30 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-black/50"
            >
              Predict Next Over
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Editorial Asymmetric Grid: Latest Cricket News (8) + Upcoming Fixtures (4) */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Latest News */}
        <div className="lg:col-span-8">
          <div className="mb-4 flex items-center justify-between border-b border-[#26303b] pb-2.5">
            <h2 className="font-display text-xl font-bold text-white">Latest Cricket News</h2>
            <Link to="/fan-zone" className="text-xs font-medium text-[#4ade80] hover:underline">
              Fan discussions →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            {/* Lead Story */}
            <article className="group md:col-span-7">
              <div className="overflow-hidden rounded-lg bg-[#161c22]">
                <SafeImage
                  src={leadStory.image}
                  alt={leadStory.title}
                  className="aspect-[16/10] w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="mt-3.5">
                <p className="text-xs font-medium text-[#4ade80]">{leadStory.category}</p>
                <h3 className="mt-1 font-display text-xl font-bold leading-snug text-white group-hover:text-[#4ade80]">
                  {leadStory.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9aa6b2]">{leadStory.summary}</p>
                <div className="mt-3 flex items-center gap-3 text-xs text-[#6b7785]">
                  <span>{leadStory.author}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {leadStory.timeAgo}
                  </span>
                  <span>·</span>
                  <span>{leadStory.readTime}</span>
                </div>
              </div>
            </article>

            {/* Stacked Secondary Headlines */}
            <div className="divide-y divide-[#26303b] md:col-span-5">
              {secondaryStories.map((article) => (
                <article
                  key={article.id}
                  className="group flex gap-3.5 py-4 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-[#9aa6b2]">{article.category}</p>
                    <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-[#e6edf3] group-hover:text-[#4ade80]">
                      {article.title}
                    </h3>
                    <p className="mt-1.5 text-[11px] text-[#6b7785]">
                      {article.timeAgo} · {article.readTime}
                    </p>
                  </div>
                  <div className="h-16 w-24 shrink-0 overflow-hidden rounded-md bg-[#161c22]">
                    <SafeImage
                      src={article.image}
                      alt={article.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Upcoming Matches Sidebar */}
        <aside className="lg:col-span-4">
          <div className="mb-4 flex items-center justify-between border-b border-[#26303b] pb-2.5">
            <h2 className="font-display text-xl font-bold text-white">Upcoming</h2>
            <Link
              to={`/match/${featured.id}`}
              className="text-xs font-medium text-[#9aa6b2] hover:text-white"
            >
              Schedule →
            </Link>
          </div>

          <div className="divide-y divide-[#26303b]">
            {upcomingMatches.map((m) => (
              <Link
                key={m.id}
                to={`/match/${m.id}`}
                onClick={() => setSelectedMatchId(m.id)}
                className="group block py-3.5 first:pt-0"
              >
                <div className="flex items-center justify-between text-[11px] text-[#6b7785]">
                  <span>{m.series.replace(/\s*\(Sample\)/i, '')}</span>
                  <span className="font-medium text-sky-400">{m.format}</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <TeamFlag code={m.teamA.code} shortName={m.teamA.shortName} size="sm" />
                    <span className="text-sm font-semibold text-[#e6edf3] group-hover:text-white">
                      {m.teamA.shortName}
                    </span>
                    <span className="text-xs text-[#6b7785]">vs</span>
                    <TeamFlag code={m.teamB.code} shortName={m.teamB.shortName} size="sm" />
                    <span className="text-sm font-semibold text-[#e6edf3] group-hover:text-white">
                      {m.teamB.shortName}
                    </span>
                  </div>
                  <span className="text-xs text-[#9aa6b2]">{m.dateLabel}</span>
                </div>
                <p className="mt-1 truncate text-xs text-[#6b7785]">{m.venue}</p>
              </Link>
            ))}
          </div>
        </aside>
      </section>

      {/* Match Highlights Strip */}
      <section>
        <div className="mb-4 flex items-center justify-between border-b border-[#26303b] pb-2.5">
          <h2 className="font-display text-xl font-bold text-white">Match Highlights</h2>
          <span className="text-xs text-[#6b7785]">Key moments</span>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {FEATURED_HIGHLIGHTS.map((hl) => (
            <Link
              key={hl.id}
              to={`/match/${hl.targetMatchId}`}
              onClick={() => setSelectedMatchId(hl.targetMatchId)}
              className="group block"
            >
              <div className="relative overflow-hidden rounded-lg bg-[#161c22]">
                <SafeImage
                  src={hl.image}
                  alt={hl.title}
                  className="aspect-[16/9] w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded bg-black/75 px-2 py-0.5 text-[11px] font-medium text-white">
                  <Play className="h-3 w-3 fill-current" />
                  {hl.duration}
                </span>
              </div>
              <h3 className="mt-2.5 text-sm font-semibold leading-snug text-[#e6edf3] group-hover:text-[#4ade80]">
                {hl.title}
              </h3>
              <p className="mt-0.5 text-xs text-[#6b7785]">{hl.match}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Tournaments */}
      <section>
        <div className="mb-4 border-b border-[#26303b] pb-2.5">
          <h2 className="font-display text-xl font-bold text-white">Featured Tournaments</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {FEATURED_TOURNAMENTS.map((tour) => (
            <button
              key={tour.id}
              type="button"
              onClick={() => setFilter(tour.filter)}
              className="hero-banner group relative h-36 overflow-hidden rounded-lg border border-[#26303b] text-left"
            >
              <SafeImage
                src={tour.image}
                alt={tour.name}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d1116]/95 via-[#0d1116]/50 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="font-display text-base font-bold text-white">{tour.name}</p>
                <p className="mt-0.5 text-xs text-slate-300">{tour.meta}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Filterable Matches Directory */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#26303b]">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
            {QUICK_LINKS.map((item) => {
              const active = filter === item.filter;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.filter)}
                  className={`shrink-0 border-b-2 pb-2.5 text-sm font-medium transition ${
                    active
                      ? 'border-[#16a34a] text-white'
                      : 'border-transparent text-[#9aa6b2] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <span className="pb-2.5 text-xs text-[#6b7785]">{liveMatches.length} live</span>
        </div>

        {liveMatches.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#9aa6b2]">
            No live matches in this category right now.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {liveMatches.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        )}

        {completedMatches.length > 0 && (
          <div className="pt-4">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#9aa6b2]">
              Recent Results
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {completedMatches.map((m) => (
                <MatchCard key={m.id} match={m} />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
