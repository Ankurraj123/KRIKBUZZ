import { useState, useRef, useEffect } from 'react';
import { Send, Users, Wifi } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ONLINE_FANS } from '../data/demoPlayers';

const QUICK_REACTIONS = ['🔥 What a shot!', '🇮🇳 Come on India!', '⚡ Big over incoming', '👏 Top bowling'];

export default function ChatBox() {
  const { chatMessages, chatError, sendChatMessage, backendMode, wsStatus, selectedMatchId } = useApp();
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [chatMessages.length]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const res = await sendChatMessage(input);
    if (res?.ok !== false) setInput('');
  };

  const onlineCount = ONLINE_FANS.filter((f) => f.online).length;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Main Chat Window */}
      <div className="glass-panel flex h-[620px] flex-col overflow-hidden rounded-3xl lg:col-span-8">
        {/* Chat Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900/60 px-5 py-3.5">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              # {backendMode === 'live' ? selectedMatchId : 'ind-vs-aus-3rd-t20i'}
            </h2>
            <p className="text-[11px] text-slate-400">
              {backendMode === 'live'
                ? `Live WebSocket (${wsStatus}) · AI-moderated · Max 5 msgs / 10s`
                : 'Demo fallback chat (backend offline)'}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00e676]/15 px-2.5 py-1 font-mono text-[10px] font-bold text-[#00ff87]">
            <Wifi className="h-3 w-3" />
            {backendMode === 'live' ? 'Live' : `${onlineCount + 124} Watching`}
          </span>
        </div>

        {chatError && (
          <div className="border-b border-rose-500/30 bg-rose-500/10 px-5 py-2 text-xs text-rose-300">
            {chatError}
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.isMe ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-[#050811] ${msg.color}`}
              >
                {msg.avatar}
              </div>
              <div className={`max-w-[78%] ${msg.isMe ? 'items-end text-right' : 'items-start'}`}>
                <div
                  className={`mb-1 flex items-center gap-2 text-[11px] ${
                    msg.isMe ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <span className="font-semibold text-white">{msg.user}</span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[9px] font-bold text-slate-300">
                    {msg.tag}
                  </span>
                  <span className="text-slate-500">{msg.time}</span>
                </div>
                <div
                  className={`inline-block rounded-2xl px-4 py-2.5 text-left text-sm leading-relaxed ${
                    msg.isMe
                      ? 'rounded-tr-sm bg-[#00e676] font-medium text-[#050811]'
                      : 'rounded-tl-sm border border-slate-800 bg-slate-900/90 text-slate-100'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {/* Quick Reactions */}
        <div className="flex gap-2 overflow-x-auto border-t border-slate-800/70 bg-slate-950/50 px-4 py-2.5 no-scrollbar">
          {QUICK_REACTIONS.map((reaction) => (
            <button
              key={reaction}
              type="button"
              onClick={() => sendChatMessage(reaction)}
              className="shrink-0 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-300 transition hover:border-[#00e676]/50 hover:text-[#00ff87]"
            >
              {reaction}
            </button>
          ))}
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2.5 border-t border-slate-800/80 bg-[#090e1c] p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Share your take on the match..."
            aria-label="Chat message"
            className="h-11 flex-1 rounded-xl border border-slate-700/80 bg-slate-900 px-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#00e676]"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            aria-label="Send message"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#00e676] px-4 text-sm font-bold text-[#050811] transition hover:bg-[#00ff87] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>

      {/* Online Fans Panel */}
      <aside className="glass-panel rounded-3xl p-5 lg:col-span-4">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-display text-sm font-bold text-white">
            <Users className="h-4 w-4 text-[#00e676]" />
            Active Fans
          </h3>
          <span className="font-mono text-[11px] text-emerald-400">{onlineCount} online</span>
        </div>
        <ul className="space-y-3">
          {ONLINE_FANS.map((fan) => (
            <li
              key={fan.id}
              className="flex items-center justify-between rounded-xl border border-slate-800/70 bg-slate-900/50 px-3 py-2.5"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-[#050811] ${fan.color}`}
                  >
                    {fan.avatar}
                  </div>
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#090e1c] ${
                      fan.online ? 'bg-[#00e676]' : 'bg-slate-600'
                    }`}
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{fan.name}</p>
                  <p className="text-[11px] text-slate-400">
                    {fan.online ? 'In match room' : 'Away'}
                  </p>
                </div>
              </div>
              <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-300">
                {fan.tag}
              </span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
