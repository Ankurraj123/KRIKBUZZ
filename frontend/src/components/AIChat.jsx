import { useState, useRef, useEffect } from 'react';
import { Send, Trash2, Loader2, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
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
        <code key={idx} className="rounded bg-[#1c242c] px-1.5 py-0.5 text-xs text-[#e6edf3]">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic text-[#cbd5e1]">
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
    <div className="kb-surface flex h-[520px] flex-col overflow-hidden rounded-xl">
      {/* Simple Chat Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#26303b] px-5 py-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Krikbuzz Assistant</h2>
          <p className="text-xs text-[#6b7785]">
            {currentMatch.teamA.shortName} vs {currentMatch.teamB.shortName} · {currentMatch.format}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedMatchId}
            onChange={(e) => setSelectedMatchId(e.target.value)}
            aria-label="Select match context"
            className="h-8 max-w-[190px] rounded-md border border-[#26303b] bg-[#101418] px-2.5 py-0 text-xs leading-8 text-[#e6edf3] outline-none focus:border-[#16a34a]"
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
            aria-label={speakAnswers ? 'Mute voice output' : 'Enable voice output'}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition ${
              speakAnswers
                ? 'border-[#16a34a] text-[#4ade80]'
                : 'border-[#26303b] text-[#9aa6b2] hover:text-white'
            }`}
          >
            {speakAnswers ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={clearAIChat}
            aria-label="Clear chat history"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#26303b] text-[#9aa6b2] transition hover:text-white"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
        {aiMessages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[82%] whitespace-pre-line rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                  isUser
                    ? 'bg-[#16a34a] text-white'
                    : 'bg-[#1c242c] text-[#e6edf3]'
                }`}
              >
                {isUser ? msg.content : formatMessageText(msg.content)}
              </div>
              <span className="mt-1 px-1 text-[11px] text-[#6b7785]">{msg.time}</span>
            </div>
          );
        })}

        {aiLoading && (
          <div className="inline-flex items-center gap-2 rounded-xl bg-[#1c242c] px-4 py-2.5 text-xs text-[#9aa6b2]">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#4ade80]" />
            Checking match stats...
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Suggested Questions */}
      <div className="flex flex-wrap gap-2 border-t border-[#26303b] px-5 py-3">
        {AI_SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={aiLoading}
            onClick={() => askAIQuestion(q)}
            className="rounded-md border border-[#26303b] bg-[#101418] px-3 py-1.5 text-xs text-[#cbd5e1] transition hover:border-[#3d4b5c] hover:text-white disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-[#26303b] bg-[#13181e] p-3.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={listening ? 'Listening… speak your question' : 'Ask a question about the match...'}
          aria-label="Ask AI question"
          className="h-10 flex-1 rounded-md border border-[#26303b] bg-[#101418] px-3.5 text-sm text-white placeholder-[#6b7785] outline-none focus:border-[#16a34a]"
        />
        {speechSupported && (
          <button
            type="button"
            onClick={toggleVoiceInput}
            disabled={aiLoading}
            aria-label={listening ? 'Stop voice input' : 'Ask by voice'}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-md border transition ${
              listening
                ? 'border-[#ef4444] text-[#ef4444]'
                : 'border-[#26303b] text-[#9aa6b2] hover:text-white'
            }`}
          >
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
        )}
        <button
          type="submit"
          disabled={!input.trim() || aiLoading}
          aria-label="Send question"
          className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#16a34a] px-4 text-xs font-semibold text-white transition hover:bg-[#15803d] disabled:opacity-40"
        >
          <Send className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
}
