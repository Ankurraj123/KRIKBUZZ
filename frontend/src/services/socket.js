/**
 * Native WebSocket client for the official Krikbuzz Live realtime endpoint:
 *   /ws?matchId=<id>&since=<seq>
 *
 * Features:
 * - Tracks `lastSeq` per connection
 * - Client-side deduplication (ignores ball events with seq <= lastSeq)
 * - Automatic exponential backoff reconnection resuming from `lastSeq`
 * - Zero Socket.IO dependency for the live match feed
 */

export function buildWsUrl(matchId, since = 0) {
  const explicit = import.meta.env.VITE_WS_URL;
  if (explicit) {
    const base = explicit.replace(/\/+$/, '');
    const sep = base.includes('?') ? '&' : '?';
    return `${base}${sep}matchId=${encodeURIComponent(matchId)}&since=${encodeURIComponent(since)}`;
  }
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws?matchId=${encodeURIComponent(matchId)}&since=${encodeURIComponent(since)}`;
}

export function createMatchWebSocket({
  matchId,
  initialSince = 0,
  onBall,
  onCommentary,
  onChat,
  onMatchUpdate,
  onInningsSummary,
  onStatusChange,
  onReplayComplete,
}) {
  let ws = null;
  let closedByUser = false;
  let reconnectAttempts = 0;
  let reconnectTimer = null;
  let lastSeq = Number.isFinite(initialSince) ? initialSince : 0;

  const connect = () => {
    if (closedByUser) return;
    onStatusChange?.('connecting');

    const url = buildWsUrl(matchId, lastSeq);
    ws = new WebSocket(url);

    ws.onopen = () => {
      reconnectAttempts = 0;
      onStatusChange?.('connected');
    };

    ws.onmessage = (event) => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }

      if (msg.type === 'ball') {
        const seq = Number(msg.seq);
        if (!Number.isFinite(seq) || seq <= lastSeq) {
          // Deduplicate strictly on the client
          return;
        }
        lastSeq = seq;
        onBall?.(msg.ball, seq, Boolean(msg.replayed));
      } else if (msg.type === 'commentary') {
        onCommentary?.(msg);
      } else if (msg.type === 'chat') {
        onChat?.(msg.message);
      } else if (msg.type === 'match_update') {
        onMatchUpdate?.(msg.match);
      } else if (msg.type === 'innings_summary') {
        onInningsSummary?.(msg);
      } else if (msg.type === 'replay_complete') {
        if (Number.isFinite(Number(msg.lastSeq)) && Number(msg.lastSeq) > lastSeq) {
          lastSeq = Number(msg.lastSeq);
        }
        onReplayComplete?.(lastSeq);
      }
    };

    ws.onclose = () => {
      if (closedByUser) {
        onStatusChange?.('closed');
        return;
      }
      onStatusChange?.('reconnecting');
      const delay = Math.min(8000, 600 * Math.pow(1.6, reconnectAttempts));
      reconnectAttempts += 1;
      reconnectTimer = setTimeout(connect, delay);
    };

    ws.onerror = () => {
      // onclose handles reconnection
    };
  };

  connect();

  return {
    getLastSeq: () => lastSeq,
    close: () => {
      closedByUser = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
        ws.close();
      }
    },
  };
}
