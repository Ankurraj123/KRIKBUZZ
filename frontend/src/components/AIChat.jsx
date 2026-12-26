import { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Trash2, Bot, User, Loader2, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AI_SUGGESTED_QUESTIONS } from '../data/demoCommentary';

function formatMessageText(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-xs text-[#00ff87]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic text-slate-300">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

export default function AIChat() {
  const {
    matches,
    selectedMatchId,
    setSelectedMatchId,
    aiMessages,
    aiLoading,
    askAIQuestion,
    clearAIChat,
  } = useApp();
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [speakAnswers, setSpeakAnswers] = useState(false);
  const endRef = useRef(null);
  const recognitionRef = useRef(null);
  const lastSpokenIdRef = useRef(null);

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  const liveMatches = matches.filter((m) => m.status === 'live');
  const currentMatch = matches.find((m) => m.id === selectedMatchId) || matches[0];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [aiMessages.length, aiLoading]);

  // Read newest AI answer aloud when Voice Output is toggled on
  useEffect(() => {
    if (!speakAnswers || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const last = aiMessages[aiMessages.length - 1];
    if (last && last.role === 'assistant' && last.id !== lastSpokenIdRef.current) {
      lastSpokenIdRef.current = last.id;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(last.content.replace(/[*_`]/g, ''));
      utter.rate = 1.05;
      window.speechSynthesis.speak(utter);
    }
  }, [aiMessages, speakAnswers]);

  const toggleVoiceInput = () => {
    if (!speechSupported) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        setInput(transcript);
        if (!aiLoading) {
          askAIQuestion(transcript);
          setInput('');
        }
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || aiLoading) return;
    askAIQuestion(input);
    setInput('');
  };

  return (
    <div className="glass-panel flex h-[660px] flex-col overflow-hidden rounded-3xl border-[#00e676]/25">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 bg-gradient-to-r from-[#00e676]/[0.08] via-slate-900/80 to-cyan-500/[0.06] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#00ff87] to-cyan-400 text-[#050811] shadow-lg shadow-emerald-500/20">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-white">
              Ask the Match AI
            </h2>
            <p className="text-[11px] text-slate-400">
              Demo analyst · Prepared for Gemini API via Express backend
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedMatchId}
            onChange={(e) => setSelectedMatchId(e.target.value)}
            aria-label="Select match context"
            className="h-9 max-w-[210px] rounded-xl border border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-200 outline-none focus:border-[#00e676]"
          >
            {liveMatches.map((m) => (
              <option key={m.id} value={m.id}>
                {m.teamA.shortName} vs {m.teamB.shortName} ({m.format})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              const next = !speakAnswers;
              setSpeakAnswers(next);
              if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
              }
            }}
            aria-label={speakAnswers ? 'Mute AI voice output' : 'Enable AI voice output'}
            title={speakAnswers ? 'Mute voice output' : 'Read answers aloud'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition ${
              speakAnswers
                ? 'border-[#00e676]/60 bg-[#00e676]/15 text-[#00ff87]'
                : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            {speakAnswers ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={clearAIChat}
            aria-label="Clear chat history"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-400 transition hover:border-rose-500/50 hover:text-rose-300"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {aiMessages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  isUser
                    ? 'bg-slate-800 text-slate-200'
                    : 'bg-gradient-to-br from-[#00e676]/25 to-cyan-500/20 text-[#00ff87] border border-[#00e676]/30'
                }`}
              >
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>
              <div className={`max-w-[82%] ${isUser ? 'text-right' : 'text-left'}`}>
                <div
                  className={`inline-block whitespace-pre-line rounded-2xl px-4 py-3 text-left text-sm leading-relaxed ${
                    isUser
                      ? 'rounded-tr-sm bg-[#00e676] font-medium text-[#050811]'
                      : 'rounded-tl-sm border border-slate-800 bg-slate-900/90 text-slate-200'
                  }`}
                >
                  {isUser ? msg.content : formatMessageText(msg.content)}
                </div>
                <p className="mt-1 px-1 text-[10px] text-slate-500">{msg.time}</p>
              </div>
            </div>
          );
        })}

        {aiLoading && (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#00e676]/30 bg-[#00e676]/15 text-[#00ff87]">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 px-4 py-3 text-xs text-slate-300">
              Analyzing {currentMatch.teamA.shortName} vs {currentMatch.teamB.shortName} telemetry...
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Suggested Prompts */}
      <div className="flex flex-wrap gap-2 border-t border-slate-800/70 bg-slate-950/60 px-4 py-3">
        {AI_SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={aiLoading}
            onClick={() => askAIQuestion(q)}
            className="rounded-full border border-[#00e676]/30 bg-[#00e676]/[0.07] px-3.5 py-1.5 text-xs font-medium text-[#00ff87] transition hover:bg-[#00e676]/20 disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2.5 border-t border-slate-800/80 bg-[#090e1c] p-4"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={listening ? 'Listening… speak your cricket question' : 'Ask about top scorer, run rate, wickets, or partnership...'}
          aria-label="Ask AI question"
          className="h-11 flex-1 rounded-xl border border-slate-700/80 bg-slate-900 px-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#00e676]"
        />
        {speechSupported && (
          <button
            type="button"
            onClick={toggleVoiceInput}
            disabled={aiLoading}
            aria-label={listening ? 'Stop voice input' : 'Ask by voice'}
            title={listening ? 'Stop listening' : 'Voice Ask the Match'}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition ${
              listening
                ? 'animate-pulse border-rose-500 bg-rose-500/20 text-rose-300'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-[#00e676]/60 hover:text-[#00ff87]'
            }`}
          >
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
        )}
        <button
          type="submit"
          disabled={!input.trim() || aiLoading}
          aria-label="Send question to AI"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#00e676] px-4 text-sm font-bold text-[#050811] transition hover:bg-[#00ff87] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Ask</span>
        </button>
      </form>
    </div>
  );
}
