import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { DEMO_MATCHES } from '../data/demoMatches';
import { MATCH_SCORECARDS, DEMO_LEADERBOARD } from '../data/demoPlayers';
import {
  INITIAL_COMMENTARY,
  SIMULATOR_BALL_EVENTS,
  INITIAL_PREDICTION_HISTORY,
  INITIAL_CHAT_MESSAGES,
  INITIAL_AI_MESSAGES,
  buildDemoAIResponse,
} from '../data/demoCommentary';
import { cricketApi, TOKEN_STORAGE_KEY } from '../services/api';
import { createMatchWebSocket } from '../services/socket';

const AppContext = createContext(null);

function addBallToOvers(oversStr) {
  const [ov, b] = String(oversStr || '0.0').split('.').map(Number);
  const nextBall = b + 1;
  return nextBall >= 6 ? `${ov + 1}.0` : `${ov}.${nextBall}`;
}

function oversToDecimal(oversStr) {
  const [ov, b] = String(oversStr || '0.0').split('.').map(Number);
  return ov + b / 6;
}

function ballToCommentaryEntry(ball) {
  const label = ball.label ?? String(ball.runs ?? 0);
  const type =
    ball.outcomeType === 'wicket'
      ? 'wicket'
      : ball.outcomeType === 'six'
        ? 'six'
        : ball.outcomeType === 'four'
          ? 'four'
          : ball.outcomeType === 'dot'
            ? 'dot'
            : 'normal';
  const title = ball.wicket
    ? `WICKET! · ${ball.bowler} to ${ball.batter}`
    : ball.extraType === 'wide'
      ? `WIDE · ${ball.bowler} to ${ball.batter}`
      : ball.extraType === 'no-ball'
        ? `NO-BALL · ${ball.bowler} to ${ball.batter}`
        : ball.batterRuns === 6
          ? `SIX! · ${ball.bowler} to ${ball.batter}`
          : ball.batterRuns === 4
            ? `FOUR! · ${ball.bowler} to ${ball.batter}`
            : `${ball.runs} run${ball.runs === 1 ? '' : 's'} · ${ball.bowler} to ${ball.batter}`;

  return {
    id: `ball-${ball.matchId}-${ball.seq}`,
    seq: ball.seq,
    over: ball.overNotation || `${ball.over}.${ball.ballInOver}`,
    runs: label,
    type,
    title,
    text: ball.commentary || 'Generating live commentary…',
    commentarySource: ball.commentarySource || 'pending',
    timestamp: `#${ball.seq}`,
  };
}

export function AppProvider({ children }) {
  const [backendMode, setBackendMode] = useState('connecting'); // 'connecting' | 'live' | 'demo'
  const [wsStatus, setWsStatus] = useState('disconnected'); // 'connecting' | 'connected' | 'reconnecting' | 'closed' | 'disconnected'
  const [lastSeq, setLastSeq] = useState(0);

  const [matches, setMatches] = useState(() => {
    try {
      const cached = localStorage.getItem('krikbuzz_offline_matches');
      return cached ? JSON.parse(cached) : DEMO_MATCHES;
    } catch {
      return DEMO_MATCHES;
    }
  });
  const [scorecards, setScorecards] = useState(() => {
    try {
      const cached = localStorage.getItem('krikbuzz_offline_scorecards');
      return cached ? JSON.parse(cached) : MATCH_SCORECARDS;
    } catch {
      return MATCH_SCORECARDS;
    }
  });
  const [commentaryMap, setCommentaryMap] = useState(INITIAL_COMMENTARY);
  const [inningsSummariesMap, setInningsSummariesMap] = useState({});
  const [wicketNotificationsEnabled, setWicketNotificationsEnabled] = useState(() => {
    try {
      return (
        localStorage.getItem('krikbuzz_wicket_alerts') === 'true' &&
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted'
      );
    } catch {
      return false;
    }
  });
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('krikbuzz_theme') === 'cricbuzz' ? 'cricbuzz' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('theme-cricbuzz', theme === 'cricbuzz');
    try {
      localStorage.setItem('krikbuzz_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'cricbuzz' : 'dark'));
  }, []);

  const [selectedMatchId, setSelectedMatchId] = useState('ind-aus-t20-1');

  // Auth state
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('krikbuzz_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authError, setAuthError] = useState('');

  // Predictions & Leaderboard
  const [userPoints, setUserPoints] = useState(1450);
  const [activePrediction, setActivePrediction] = useState(null);
  const [predictionHistory, setPredictionHistory] = useState(INITIAL_PREDICTION_HISTORY);
  const [liveLeaderboard, setLiveLeaderboard] = useState([]);
  const [lockSeconds, setLockSeconds] = useState(42);
  const [predictionLocked, setPredictionLocked] = useState(false);

  // Fan Zone chat state
  const [chatMessages, setChatMessages] = useState(INITIAL_CHAT_MESSAGES);
  const [chatError, setChatError] = useState('');

  // AI Assistant state
  const [aiMessages, setAiMessages] = useState(INITIAL_AI_MESSAGES);
  const [aiLoading, setAiLoading] = useState(false);

  // Simulator state
  const [simulatorRunning, setSimulatorRunning] = useState(false);
  const [simulatorMatchId, setSimulatorMatchId] = useState('demo');
  const [simulatorBallCount, setSimulatorBallCount] = useState(0);
  const [simulatorSpeedMs, setSimulatorSpeedMs] = useState(3000);
  const [toast, setToast] = useState(null);

  const wsRef = useRef(null);
  const userRef = useRef(user);
  const wicketNotifRef = useRef(wicketNotificationsEnabled);
  useEffect(() => {
    userRef.current = user;
  }, [user]);
  useEffect(() => {
    wicketNotifRef.current = wicketNotificationsEnabled;
  }, [wicketNotificationsEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem('krikbuzz_offline_matches', JSON.stringify(matches));
    } catch {
      // ignore quota errors
    }
  }, [matches]);

  useEffect(() => {
    try {
      localStorage.setItem('krikbuzz_offline_scorecards', JSON.stringify(scorecards));
    } catch {
      // ignore quota errors
    }
  }, [scorecards]);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(t);
  }, [toast]);

  const toggleWicketNotifications = useCallback(async () => {
    if (typeof Notification === 'undefined') {
      showToast('Browser notifications are not supported on this device.', 'error');
      return;
    }
    if (wicketNotificationsEnabled) {
      setWicketNotificationsEnabled(false);
      localStorage.setItem('krikbuzz_wicket_alerts', 'false');
      showToast('Wicket push alerts muted.', 'info');
      return;
    }
    let permission = Notification.permission;
    if (permission === 'default') {
      permission = await Notification.requestPermission();
    }
    if (permission === 'granted') {
      setWicketNotificationsEnabled(true);
      localStorage.setItem('krikbuzz_wicket_alerts', 'true');
      showToast('Wicket push alerts enabled!', 'success');
    } else {
      showToast('Notification permission denied in browser settings.', 'error');
    }
  }, [wicketNotificationsEnabled, showToast]);

  const refreshLeaderboard = useCallback(async (matchId = 'demo') => {
    try {
      const data = await cricketApi.getLeaderboard(matchId);
      if (Array.isArray(data.leaderboard)) {
        setLiveLeaderboard(data.leaderboard);
        const me = data.leaderboard.find((row) => row.userId === userRef.current?.id);
        if (me) setUserPoints(me.points);
      }
    } catch {
      // ignore if offline
    }
  }, []);

  const refreshMyPredictions = useCallback(async (matchId = 'demo') => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return;
    try {
      const data = await cricketApi.getMyPredictions(matchId);
      if (Array.isArray(data.predictions)) {
        setPredictionHistory(
          data.predictions.map((p) => ({
            id: p.id,
            match: `${p.matchId.toUpperCase()} · Inn ${p.innings}`,
            over: `Over ${p.over}`,
            pick: p.bucket,
            actual: p.actualRuns !== null && p.actualRuns !== undefined ? `${p.actualRuns} runs (${p.actualBucket})` : 'Pending…',
            status: p.status === 'scored' ? (p.points > 0 ? 'won' : 'lost') : 'pending',
            points: p.status === 'scored' ? `+${p.points}` : p.status === 'locked' ? 'Locked' : 'Open',
            time: new Date(p.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          }))
        );
      }
    } catch {
      // ignore
    }
  }, []);

  const refreshChatHistory = useCallback(async (matchId = 'demo') => {
    try {
      const data = await cricketApi.getChatHistory(matchId);
      if (Array.isArray(data.messages)) {
        setChatMessages(
          data.messages.map((m) => ({
            id: m.id,
            user: m.userName,
            avatar: m.avatar || m.userName.slice(0, 2).toUpperCase(),
            tag: m.tag || (m.userRole === 'admin' ? 'ADMIN' : 'FAN'),
            color: m.userRole === 'admin' ? 'from-amber-400 to-orange-400' : 'from-blue-500 to-cyan-400',
            text: m.text,
            category: m.category || 'match',
            imageUrl: m.imageUrl || '',
            time: new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isMe: m.userId === userRef.current?.id,
          }))
        );
      }
    } catch {
      // ignore
    }
  }, []);

  // Probe live backend on mount & restore session
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        await cricketApi.health();
        if (cancelled) return;

        const matchRes = await cricketApi.getMatches();
        const serverMatches = matchRes.matches || [];
        if (cancelled) return;

        setBackendMode('live');
        if (serverMatches.length > 0) {
          setMatches(serverMatches);
          const scMap = {};
          const sumMap = {};
          serverMatches.forEach((m) => {
            if (m.scorecard) scMap[m.id] = m.scorecard;
            if (Array.isArray(m.inningsSummaries) && m.inningsSummaries.length > 0) {
              sumMap[m.id] = m.inningsSummaries;
            }
          });
          setScorecards((prev) => ({ ...prev, ...scMap }));
          setInningsSummariesMap((prev) => ({ ...prev, ...sumMap }));

          const demoMatch = serverMatches.find((m) => m.id === 'demo') || serverMatches[0];
          setSelectedMatchId(demoMatch.id);
          setSimulatorMatchId(demoMatch.id);
          setSimulatorRunning(true);
          setUserPoints(0);

          // Preload recent chat & leaderboard
          refreshLeaderboard(demoMatch.id);
          refreshChatHistory(demoMatch.id);
        }

        // Restore real JWT session if present
        const token = localStorage.getItem(TOKEN_STORAGE_KEY);
        if (token) {
          try {
            const profile = await cricketApi.getProfile();
            if (!cancelled && profile.user) {
              setUser(profile.user);
              localStorage.setItem('krikbuzz_user', JSON.stringify(profile.user));
              refreshMyPredictions('demo');
            }
          } catch {
            localStorage.removeItem(TOKEN_STORAGE_KEY);
            localStorage.removeItem('krikbuzz_user');
            if (!cancelled) setUser(null);
          }
        }
      } catch {
        if (!cancelled) {
          setBackendMode('demo');
          setWsStatus('disconnected');
        }
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, [refreshChatHistory, refreshLeaderboard, refreshMyPredictions]);

  // Connect native WebSocket `/ws?matchId=<id>&since=<seq>` when in live mode
  useEffect(() => {
    if (backendMode !== 'live') return undefined;
    const activeMatch = matches.find((m) => m.id === selectedMatchId);
    const activeId = activeMatch ? activeMatch.id : 'demo';
    const initialSince = Math.max(0, (activeMatch?.lastSeq || 0) - 40);

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    setCommentaryMap((prev) => ({ ...prev, [activeId]: prev[activeId] || [] }));

    const handle = createMatchWebSocket({
      matchId: activeId,
      initialSince,
      onStatusChange: (status) => setWsStatus(status),
      onBall: (ball, seq, replayed) => {
        setLastSeq(seq);
        if (!replayed) {
          setSimulatorBallCount((c) => c + 1);
          if (ball.wicket && wicketNotifRef.current && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            try {
              new Notification(`WICKET! ${ball.dismissedBatter || ball.batter} OUT`, {
                body: `${ball.bowler} strikes (${ball.wicketKind || 'wicket'}). ${ball.battingTeam} ${ball.teamRunsAfter}/${ball.teamWicketsAfter} (${ball.teamOversAfter} ov)`,
                icon: '/icon.svg',
                tag: `wicket-${ball.matchId}-${seq}`,
              });
            } catch {
              // ignore notification error
            }
          }
        }
        setCommentaryMap((prev) => {
          const existing = prev[activeId] || [];
          if (existing.some((e) => e.seq === seq)) return prev;
          const next = [ballToCommentaryEntry(ball), ...existing]
            .sort((a, b) => (b.seq || 0) - (a.seq || 0))
            .slice(0, 60);
          return { ...prev, [activeId]: next };
        });
        if (ball.overCompleted) {
          refreshLeaderboard(activeId);
          refreshMyPredictions(activeId);
        }
      },
      onCommentary: ({ seq, commentary, commentarySource }) => {
        setCommentaryMap((prev) => {
          const list = prev[activeId];
          if (!list) return prev;
          return {
            ...prev,
            [activeId]: list.map((entry) =>
              entry.seq === seq ? { ...entry, text: commentary, commentarySource } : entry
            ),
          };
        });
      },
      onMatchUpdate: (updatedMatch) => {
        if (!updatedMatch?.id) return;
        setMatches((prev) => {
          const exists = prev.some((m) => m.id === updatedMatch.id);
          return exists
            ? prev.map((m) => (m.id === updatedMatch.id ? updatedMatch : m))
            : [updatedMatch, ...prev];
        });
        if (updatedMatch.scorecard) {
          setScorecards((prev) => ({ ...prev, [updatedMatch.id]: updatedMatch.scorecard }));
        }
        if (Array.isArray(updatedMatch.inningsSummaries) && updatedMatch.inningsSummaries.length > 0) {
          setInningsSummariesMap((prev) => ({
            ...prev,
            [updatedMatch.id]: updatedMatch.inningsSummaries,
          }));
        }
      },
      onInningsSummary: (summaryEv) => {
        if (!summaryEv?.matchId) return;
        setInningsSummariesMap((prev) => {
          const existing = prev[summaryEv.matchId] || [];
          const dup = existing.some(
            (s) => s.cycle === summaryEv.cycle && s.innings === summaryEv.innings
          );
          if (dup) return prev;
          return {
            ...prev,
            [summaryEv.matchId]: [...existing, summaryEv].slice(-6),
          };
        });
      },
      onChat: (msg) => {
        if (!msg?.id) return;
        setChatMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [
            ...prev,
            {
              id: msg.id,
              user: msg.userName,
              avatar: msg.avatar || msg.userName.slice(0, 2).toUpperCase(),
              tag: msg.tag || (msg.userRole === 'admin' ? 'ADMIN' : 'FAN'),
              color:
                msg.userRole === 'admin'
                  ? 'from-amber-400 to-orange-400'
                  : 'from-[#00e676] to-teal-400',
              text: msg.text,
              category: msg.category || 'match',
              imageUrl: msg.imageUrl || '',
              time: new Date(msg.createdAt || Date.now()).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              }),
              isMe: msg.userId === userRef.current?.id,
            },
          ];
        });
      },
    });

    wsRef.current = handle;
    refreshChatHistory(activeId);
    refreshLeaderboard(activeId);
    if (localStorage.getItem(TOKEN_STORAGE_KEY)) {
      refreshMyPredictions(activeId);
    }

    return () => {
      handle.close();
      wsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backendMode, selectedMatchId]);

  // Countdown timer for demo mode fallback
  useEffect(() => {
    if (backendMode === 'live') return undefined;
    const timer = setInterval(() => {
      setLockSeconds((prev) => {
        if (prev <= 1) {
          setPredictionLocked((locked) => !locked);
          return 45;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [backendMode]);

  // Simulate ball (live admin endpoint OR demo local fallback)
  const triggerSimulatedBall = useCallback(
    async (targetId = simulatorMatchId, forcedEvent = null) => {
      if (backendMode === 'live') {
        try {
          const outcome = forcedEvent
            ? { outcome: forcedEvent.label }
            : {};
          const res = await cricketApi.simulateBall(targetId, outcome);
          showToast(
            `Live ball #${res.seq} pushed: ${res.ball.label} (${res.match.teamA.score} / ${res.match.teamB.score})`,
            res.ball.wicket ? 'warn' : 'success'
          );
        } catch (err) {
          showToast(err.message || 'Admin login required to simulate live balls', 'warn');
        }
        return;
      }

      // Demo fallback
      const event =
        forcedEvent ||
        SIMULATOR_BALL_EVENTS[Math.floor(Math.random() * SIMULATOR_BALL_EVENTS.length)];

      setSimulatorBallCount((c) => c + 1);
      setMatches((prevMatches) =>
        prevMatches.map((m) => {
          if (m.id !== targetId || m.status !== 'live') return m;
          const battingKey = m.currentInnings === 2 ? 'teamB' : 'teamA';
          const side = m[battingKey];
          const newRuns = side.runs + event.runs;
          const newWickets = event.type === 'wicket' ? Math.min(10, side.wickets + 1) : side.wickets;
          const newOvers = addBallToOvers(side.overs);
          const decOvers = Math.max(0.166, oversToDecimal(newOvers));
          const updatedSide = {
            ...side,
            runs: newRuns,
            wickets: newWickets,
            overs: newOvers,
            score: `${newRuns}/${newWickets}`,
            crr: (newRuns / decOvers).toFixed(2),
          };
          return {
            ...m,
            [battingKey]: updatedSide,
            recentBalls: [...(m.recentBalls || []).slice(-5), event.label],
          };
        })
      );

      setCommentaryMap((prev) => {
        const entry = {
          id: `sim-${Date.now()}`,
          over: 'LIVE',
          runs: event.label,
          type: event.type,
          title: `${event.label} · Demo Local Delivery`,
          text: event.text,
          timestamp: 'Demo Sim',
        };
        return {
          ...prev,
          [targetId]: [entry, ...(prev[targetId] || [])].slice(0, 30),
        };
      });
      showToast(`Demo Simulator: ${event.label}`, event.type === 'wicket' ? 'warn' : 'success');
    },
    [backendMode, simulatorMatchId, showToast]
  );

  // Auto-run simulator interval (demo mode only; live mode simulator runs server-side!)
  useEffect(() => {
    if (backendMode === 'live' || !simulatorRunning) return undefined;
    const interval = setInterval(() => {
      triggerSimulatedBall(simulatorMatchId);
    }, simulatorSpeedMs);
    return () => clearInterval(interval);
  }, [backendMode, simulatorRunning, simulatorMatchId, simulatorSpeedMs, triggerSimulatedBall]);

  // Predictions submit
  const submitPrediction = useCallback(
    async (option, overrideTarget = null) => {
      const normalizedBucket = String(option).replace('–', '-');
      if (backendMode === 'live') {
        const match = matches.find((m) => m.id === selectedMatchId) || matches[0];
        if (!user) {
          showToast('Please log in to submit predictions.', 'warn');
          return { ok: false, error: 'Login required' };
        }
        const innings = overrideTarget?.innings ?? match.currentInnings ?? 1;
        const over = overrideTarget?.over ?? (match.currentOver ? match.currentOver + 1 : 2);
        try {
          const res = await cricketApi.submitPrediction(match.id, {
            innings,
            over,
            bucket: normalizedBucket,
          });
          setActivePrediction({
            option: normalizedBucket,
            over: `Over ${res.prediction.over}`,
            innings: res.prediction.innings,
            match: `${match.teamA.shortName} vs ${match.teamB.shortName}`,
            lockedAt: new Date(res.prediction.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
          });
          showToast(
            `Prediction saved for Inn ${innings}, Over ${over}: ${normalizedBucket} runs`,
            'success'
          );
          refreshMyPredictions(match.id);
          refreshLeaderboard(match.id);
          return { ok: true, prediction: res.prediction };
        } catch (err) {
          showToast(err.message, 'warn');
          return { ok: false, error: err.message };
        }
      }

      // Demo fallback
      if (predictionLocked) {
        showToast('Predictions are locked for this over!', 'warn');
        return { ok: false, error: 'Locked' };
      }
      setActivePrediction({
        option: normalizedBucket,
        over: 'Over 18',
        match: 'IND vs AUS · 3rd T20I (Demo)',
        lockedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
      setPredictionHistory((prev) => [
        {
          id: `pred-${Date.now()}`,
          match: 'IND vs AUS · 3rd T20I',
          over: 'Over 18',
          pick: normalizedBucket,
          actual: 'Pending...',
          status: 'pending',
          points: 'Open (Demo)',
          time: 'Just now',
        },
        ...prev.filter((item) => item.over !== 'Over 18' || item.status !== 'pending'),
      ]);
      showToast(`Demo prediction saved: ${normalizedBucket} runs`, 'success');
      return { ok: true };
    },
    [backendMode, matches, predictionLocked, refreshLeaderboard, refreshMyPredictions, selectedMatchId, showToast, user]
  );

  // Fan Zone chat / social post send
  const sendChatMessage = useCallback(
    async (text, options = {}) => {
      const trimmed = String(text || '').trim();
      if (!trimmed) return { ok: false };
      setChatError('');

      if (backendMode === 'live') {
        if (!user) {
          const msg = 'Please log in to post in the Fan Zone.';
          setChatError(msg);
          showToast(msg, 'warn');
          return { ok: false, error: msg };
        }
        try {
          await cricketApi.postChat(selectedMatchId, trimmed, {
            category: options.category || 'match',
            imageUrl: options.imageUrl || '',
          });
          return { ok: true };
        } catch (err) {
          const friendly =
            err.status === 503
              ? 'AI moderation is briefly busy — please try posting again in a moment.'
              : err.message;
          setChatError(friendly);
          showToast(friendly, 'warn');
          return { ok: false, error: friendly };
        }
      }

      // Demo fallback
      const msg = {
        id: `msg-${Date.now()}`,
        user: user?.name || 'You (Demo Fan)',
        avatar: user?.name ? user.name.slice(0, 2).toUpperCase() : 'KB',
        tag: user?.role === 'admin' ? 'ADMIN' : 'IND',
        color: 'from-[#00e676] to-teal-400',
        text: trimmed,
        category: options.category || 'match',
        imageUrl: options.imageUrl || '',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMe: true,
      };
      setChatMessages((prev) => [...prev, msg]);
      return { ok: true };
    },
    [backendMode, selectedMatchId, showToast, user]
  );

  // Ask AI Assistant
  const askAIQuestion = useCallback(
    async (question) => {
      const trimmed = String(question || '').trim();
      if (!trimmed || aiLoading) return;
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setAiMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', content: trimmed, time: now },
      ]);
      setAiLoading(true);

      const match = matches.find((m) => m.id === selectedMatchId) || matches[0];

      if (backendMode === 'live') {
        try {
          const res = await cricketApi.askMatch(match.id, trimmed);
          setAiMessages((prev) => [
            ...prev,
            {
              id: `ai-${Date.now()}`,
              role: 'assistant',
              content: res.answer,
              time: `${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · ${res.source}`,
            },
          ]);
        } catch (err) {
          setAiMessages((prev) => [
            ...prev,
            {
              id: `ai-err-${Date.now()}`,
              role: 'assistant',
              content: `Error querying backend AI: ${err.message}`,
              time: 'Error',
            },
          ]);
        } finally {
          setAiLoading(false);
        }
        return;
      }

      // Demo fallback
      const sc = scorecards[match.id] || scorecards['ind-aus-t20-1'];
      setTimeout(() => {
        const reply = buildDemoAIResponse(trimmed, match, sc);
        setAiMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            role: 'assistant',
            content: reply,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
        setAiLoading(false);
      }, 400);
    },
    [aiLoading, backendMode, matches, scorecards, selectedMatchId]
  );

  const clearAIChat = useCallback(() => {
    setAiMessages(INITIAL_AI_MESSAGES);
  }, []);

  // Auth actions (real backend JWT when live; demo fallback when backend unreachable)
  const login = useCallback(
    async ({ email, password }) => {
      setAuthError('');
      if (backendMode === 'live') {
        try {
          const res = await cricketApi.login({ email, password });
          localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
          localStorage.setItem('krikbuzz_user', JSON.stringify(res.user));
          setUser(res.user);
          showToast(`Signed in as ${res.user.name} (${res.user.role.toUpperCase()})`, 'success');
          refreshMyPredictions(selectedMatchId);
          refreshLeaderboard(selectedMatchId);
          return { ok: true, user: res.user };
        } catch (err) {
          setAuthError(err.message);
          return { ok: false, error: err.message };
        }
      }
      const nextUser = { id: `demo-${Date.now()}`, name: email.split('@')[0], email, role: 'fan' };
      setUser(nextUser);
      localStorage.setItem('krikbuzz_user', JSON.stringify(nextUser));
      showToast(`Demo backend offline — signed in locally as ${nextUser.name}`, 'info');
      return { ok: true, user: nextUser };
    },
    [backendMode, refreshLeaderboard, refreshMyPredictions, selectedMatchId, showToast]
  );

  const signup = useCallback(
    async ({ name, email, password }) => {
      setAuthError('');
      if (backendMode === 'live') {
        try {
          const res = await cricketApi.signup({ name, email, password });
          localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
          localStorage.setItem('krikbuzz_user', JSON.stringify(res.user));
          setUser(res.user);
          showToast(`Account created! Welcome, ${res.user.name} (FAN)`, 'success');
          refreshMyPredictions(selectedMatchId);
          refreshLeaderboard(selectedMatchId);
          return { ok: true, user: res.user };
        } catch (err) {
          setAuthError(err.message);
          return { ok: false, error: err.message };
        }
      }
      const nextUser = { id: `demo-${Date.now()}`, name, email, role: 'fan' };
      setUser(nextUser);
      localStorage.setItem('krikbuzz_user', JSON.stringify(nextUser));
      showToast(`Demo backend offline — created local fan session`, 'info');
      return { ok: true, user: nextUser };
    },
    [backendMode, refreshLeaderboard, refreshMyPredictions, selectedMatchId, showToast]
  );

  const loginDemo = useCallback(
    ({ name, email, role = 'fan' }) => {
      if (backendMode === 'live') {
        showToast('Live backend active — please sign in with email & password.', 'warn');
        return;
      }
      const nextUser = {
        id: `demo-${Date.now()}`,
        name: name || email.split('@')[0],
        email,
        role,
        joinedAt: 'Demo Session',
      };
      setUser(nextUser);
      localStorage.setItem('krikbuzz_user', JSON.stringify(nextUser));
      showToast(`Signed in as ${nextUser.name} (${role.toUpperCase()}) [DEMO]`, 'success');
    },
    [backendMode, showToast]
  );

  const logoutDemo = useCallback(() => {
    setUser(null);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem('krikbuzz_user');
    showToast('Signed out', 'info');
  }, [showToast]);

  // Toggle server simulator (admin only in live mode)
  const toggleSimulator = useCallback(
    async (nextRunning) => {
      if (backendMode === 'live') {
        try {
          const res = await cricketApi.controlSimulator({
            action: nextRunning ? 'start' : 'stop',
            matchId: simulatorMatchId,
            intervalMs: simulatorSpeedMs,
          });
          setSimulatorRunning(Boolean(res.simulator.running));
          showToast(
            res.simulator.running ? 'Server simulator started' : 'Server simulator paused',
            'success'
          );
        } catch (err) {
          showToast(err.message || 'Admin access required to control simulator', 'warn');
        }
        return;
      }
      setSimulatorRunning(nextRunning);
    },
    [backendMode, showToast, simulatorMatchId, simulatorSpeedMs]
  );

  // Leaderboard (live DB data when connected; demo fallback otherwise)
  const leaderboard = useMemo(() => {
    if (backendMode === 'live') {
      return liveLeaderboard.map((item) => ({
        ...item,
        city: item.badge,
        isCurrentUser: item.userId === user?.id,
      }));
    }
    const merged = DEMO_LEADERBOARD.map((entry) =>
      entry.isCurrentUser
        ? {
            ...entry,
            username: user?.name ? `${user.name} (You)` : entry.username,
            points: userPoints,
            avatar: user?.name ? user.name.slice(0, 2).toUpperCase() : 'KB',
          }
        : entry
    );
    return [...merged]
      .sort((a, b) => b.points - a.points)
      .map((item, idx) => ({ ...item, rank: idx + 1 }));
  }, [backendMode, liveLeaderboard, user, userPoints]);

  const value = {
    backendMode,
    wsStatus,
    lastSeq,
    matches,
    setMatches,
    scorecards,
    commentaryMap,
    inningsSummariesMap,
    wicketNotificationsEnabled,
    toggleWicketNotifications,
    selectedMatchId,
    setSelectedMatchId,
    user,
    authError,
    login,
    signup,
    loginDemo,
    logoutDemo,
    userPoints,
    activePrediction,
    predictionHistory,
    lockSeconds,
    predictionLocked,
    submitPrediction,
    chatMessages,
    chatError,
    sendChatMessage,
    aiMessages,
    aiLoading,
    askAIQuestion,
    clearAIChat,
    leaderboard,
    simulatorRunning,
    setSimulatorRunning: toggleSimulator,
    simulatorMatchId,
    setSimulatorMatchId,
    simulatorBallCount,
    simulatorSpeedMs,
    setSimulatorSpeedMs,
    triggerSimulatedBall,
    toast,
    showToast,
    theme,
    toggleTheme,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
