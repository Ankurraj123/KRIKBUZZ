import { useRef } from 'react';
import ChatBox from '../components/ChatBox';
import SafeImage from '../components/SafeImage';

export default function FanZone() {
  const composerRef = useRef(null);

  const handleJoinClick = () => {
    composerRef.current?.focus();
    composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="space-y-8">
      {/* Community Hero Banner with Real Indian Cricket Celebration Photo */}
      <section className="hero-banner relative overflow-hidden rounded-xl border border-[#26303b] bg-[#161c22]">
        <SafeImage
          src="/images/india-celebrating.jpg"
          fallbackSrc="/images/fans-cheering.jpg"
          alt="Indian cricket players celebrating together on the field"
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover object-center sm:object-right opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0d1116]/95 via-[#0d1116]/82 to-[#0d1116]/25"
        />

        <div className="relative flex flex-wrap items-end justify-between gap-6 p-6 sm:p-8">
          <div className="max-w-lg">
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Fan Zone
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
              Talk tactics, celebrate wickets, vote in live match polls, and share your view from the stands.
            </p>
          </div>
          <button
            type="button"
            onClick={handleJoinClick}
            className="rounded-md bg-[#16a34a] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#15803d]"
          >
            Start a post
          </button>
        </div>
      </section>

      <ChatBox composerInputRef={composerRef} />
    </div>
  );
}
