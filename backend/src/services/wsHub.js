import crypto from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';
import Redis from 'ioredis';
import { Ball } from '../models/Ball.js';

const REDIS_CHANNEL = 'krikbuzz:ws:events';

/**
 * Race-safe Native WebSocket Hub mounted at exact path `/ws?matchId=<id>&since=<seq>`.
 *
 * Replay-to-Live Handoff Strategy (Subscription-First, Buffered Replay):
 * 1. Register client into room IMMEDIATELY with state='replaying' BEFORE querying MongoDB.
 * 2. Any live events arriving during DB replay are pushed into `client.buffer`.
 * 3. Query historical balls with `seq > since` sorted ascending by `seq`.
 * 4. Stream historical balls to client, updating `client.lastSentSeq`.
 * 5. Synchronously drain `client.buffer` (sorted by seq for balls), skipping any ball with `seq <= lastSentSeq`.
 * 6. Transition `client.state = 'live'`. Because drain + state flip run synchronously in the Node event loop,
 *    NO ball can ever be skipped or duplicated between replay and live broadcast.
 */

export class WsHub {
  constructor() {
    this.wss = null;
    this.rooms = new Map(); // matchId -> Set<clientCtx>
    this.heartbeatTimer = null;
    this.instanceId = crypto.randomUUID();
    this.pubClient = null;
    this.subClient = null;
  }

  /**
   * Optional Redis pub/sub (or compatible adapter) for multi-instance WebSocket scaling (G1).
   */
  async initRedisPubSub(redisUrlOrAdapter) {
    if (!redisUrlOrAdapter) return false;
    if (typeof redisUrlOrAdapter === 'object' && redisUrlOrAdapter.publish && redisUrlOrAdapter.subscribe) {
      this.pubClient = redisUrlOrAdapter;
      this.subClient = redisUrlOrAdapter;
      await this.subClient.subscribe(REDIS_CHANNEL, (raw) => {
        this.handlePubSubMessage(raw);
      });
      return true;
    }

    const pub = new Redis(redisUrlOrAdapter, { maxRetriesPerRequest: 2, lazyConnect: true });
    const sub = new Redis(redisUrlOrAdapter, { maxRetriesPerRequest: 2, lazyConnect: true });
    await Promise.all([pub.connect(), sub.connect()]);
    await sub.subscribe(REDIS_CHANNEL);
    sub.on('message', (channel, raw) => {
      if (channel === REDIS_CHANNEL) {
        this.handlePubSubMessage(raw);
      }
    });
    this.pubClient = pub;
    this.subClient = sub;
    return true;
  }

  handlePubSubMessage(raw) {
    try {
      const msg = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!msg || msg.originId === this.instanceId) return;
      if (msg.matchId && msg.payload) {
        this.deliverToLocalRooms(msg.matchId, msg.payload);
      }
    } catch {
      // ignore malformed pubsub frames
    }
  }

  attach(httpServer) {
    if (this.wss) return this.wss;

    this.wss = new WebSocketServer({ noServer: true });

    httpServer.on('upgrade', (req, socket, head) => {
      try {
        const url = new URL(req.url, 'http://localhost');
        if (url.pathname !== '/ws') {
          socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
          socket.destroy();
          return;
        }
        this.wss.handleUpgrade(req, socket, head, (ws) => {
          this.handleConnection(ws, url);
        });
      } catch {
        socket.destroy();
      }
    });

    this.heartbeatTimer = setInterval(() => {
      if (!this.wss) return;
      for (const clients of this.rooms.values()) {
        for (const ctx of clients) {
          if (!ctx.isAlive) {
            ctx.ws.terminate();
            continue;
          }
          ctx.isAlive = false;
          if (ctx.ws.readyState === WebSocket.OPEN) {
            ctx.ws.ping();
          }
        }
      }
    }, 30000);
    this.heartbeatTimer.unref?.();

    return this.wss;
  }

  async handleConnection(ws, url) {
    const matchId = (url.searchParams.get('matchId') || 'demo').trim();
    const rawSince = url.searchParams.get('since');
    const parsedSince = rawSince !== null ? Number(rawSince) : 0;
    const since = Number.isFinite(parsedSince) && parsedSince >= 0 ? Math.floor(parsedSince) : 0;

    const ctx = {
      ws,
      matchId,
      state: 'replaying',
      buffer: [],
      lastSentSeq: since,
      isAlive: true,
    };

    // STEP 1: Subscribe FIRST before any async DB read
    if (!this.rooms.has(matchId)) {
      this.rooms.set(matchId, new Set());
    }
    this.rooms.get(matchId).add(ctx);

    ws.on('pong', () => {
      ctx.isAlive = true;
    });

    ws.on('close', () => {
      this.removeClient(ctx);
    });

    ws.on('error', () => {
      this.removeClient(ctx);
    });

    try {
      // STEP 2: Replay historical missed balls in strictly ascending sequence order
      const missedBalls = await Ball.find({
        matchId,
        seq: { $gt: since },
      })
        .sort({ seq: 1 })
        .lean();

      if (ws.readyState !== WebSocket.OPEN) {
        this.removeClient(ctx);
        return;
      }

      for (const b of missedBalls) {
        if (b.seq <= ctx.lastSentSeq) continue;
        this.safeSend(ws, {
          type: 'ball',
          seq: b.seq,
          replayed: true,
          ball: formatBallForWire(b),
        });
        ctx.lastSentSeq = b.seq;
      }

      // STEP 3: Synchronously drain buffered live events (dedup by seq for balls)
      const bufferedBalls = [];
      const bufferedOther = [];
      for (const item of ctx.buffer) {
        if (item.type === 'ball') bufferedBalls.push(item);
        else bufferedOther.push(item);
      }
      bufferedBalls.sort((a, b) => a.seq - b.seq);

      for (const ev of bufferedBalls) {
        if (ev.seq <= ctx.lastSentSeq) continue;
        this.safeSend(ws, ev);
        ctx.lastSentSeq = ev.seq;
      }
      for (const ev of bufferedOther) {
        this.safeSend(ws, ev);
      }

      ctx.buffer = [];
      // STEP 4: Atomic transition to live state (no await between drain and flip)
      ctx.state = 'live';

      this.safeSend(ws, {
        type: 'replay_complete',
        matchId,
        lastSeq: ctx.lastSentSeq,
      });
    } catch (err) {
      if (process.env.NODE_ENV !== 'test') {
        console.error('[WS Replay Error]', err);
      }
      this.safeSend(ws, { type: 'error', message: 'Failed to replay match history.' });
      ws.close(1011, 'Replay error');
      this.removeClient(ctx);
    }
  }

  removeClient(ctx) {
    const room = this.rooms.get(ctx.matchId);
    if (!room) return;
    room.delete(ctx);
    if (room.size === 0) {
      this.rooms.delete(ctx.matchId);
    }
  }

  safeSend(ws, payload) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    }
  }

  broadcast(matchId, payload) {
    this.deliverToLocalRooms(matchId, payload);

    if (this.pubClient) {
      const envelope = JSON.stringify({
        originId: this.instanceId,
        matchId,
        payload,
      });
      Promise.resolve(this.pubClient.publish(REDIS_CHANNEL, envelope)).catch((err) => {
        if (process.env.NODE_ENV !== 'test') {
          console.error('[WS Redis Publish Error]', err.message);
        }
      });
    }
  }

  deliverToLocalRooms(matchId, payload) {
    const room = this.rooms.get(matchId);
    if (!room || room.size === 0) return;

    const encoded = payload.type === 'ball' ? null : JSON.stringify(payload);
    for (const ctx of room) {
      if (ctx.ws.readyState !== WebSocket.OPEN) continue;

      if (ctx.state === 'replaying') {
        // Buffer live events until DB replay completes
        ctx.buffer.push(payload);
        continue;
      }

      if (payload.type === 'ball') {
        if (payload.seq <= ctx.lastSentSeq) continue;
        ctx.lastSentSeq = payload.seq;
        this.safeSend(ctx.ws, payload);
      } else {
        ctx.ws.send(encoded);
      }
    }
  }

  broadcastBall(matchId, ballDoc) {
    const wireBall = formatBallForWire(ballDoc);
    this.broadcast(matchId, {
      type: 'ball',
      seq: wireBall.seq,
      ball: wireBall,
      sentAt: Date.now(),
    });
  }

  broadcastCommentary(matchId, seq, commentary, source = 'gemini') {
    this.broadcast(matchId, {
      type: 'commentary',
      matchId,
      seq,
      commentary,
      commentarySource: source,
    });
  }

  broadcastChat(matchId, message) {
    this.broadcast(matchId, {
      type: 'chat',
      matchId,
      message,
    });
  }

  broadcastMatchUpdate(matchId, match) {
    this.broadcast(matchId, {
      type: 'match_update',
      matchId,
      match,
    });
  }

  broadcastInningsSummary(matchId, summaryPayload) {
    this.broadcast(matchId, {
      type: 'innings_summary',
      matchId,
      ...summaryPayload,
    });
  }

  getClientCount(matchId) {
    if (matchId) return this.rooms.get(matchId)?.size || 0;
    let total = 0;
    for (const room of this.rooms.values()) total += room.size;
    return total;
  }

  close() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.subClient && typeof this.subClient.quit === 'function') {
      this.subClient.quit().catch(() => {});
    }
    if (this.pubClient && typeof this.pubClient.quit === 'function') {
      this.pubClient.quit().catch(() => {});
    }
    this.pubClient = null;
    this.subClient = null;
    if (this.wss) {
      this.wss.close();
      this.wss = null;
    }
    this.rooms.clear();
  }
}

export function formatBallForWire(b) {
  return {
    matchId: b.matchId,
    seq: b.seq,
    cycle: b.cycle,
    innings: b.innings,
    over: b.over,
    ballInOver: b.ballInOver,
    overNotation: b.overNotation,
    legalBall: b.legalBall,
    batter: b.batter,
    nonStriker: b.nonStriker,
    bowler: b.bowler,
    battingTeam: b.battingTeam,
    bowlingTeam: b.bowlingTeam,
    batterRuns: b.batterRuns,
    extraType: b.extraType,
    extraRuns: b.extraRuns,
    runs: b.runs,
    label: b.label,
    outcomeType: b.outcomeType,
    wicket: b.wicket,
    wicketKind: b.wicketKind,
    dismissedBatter: b.dismissedBatter,
    teamRunsAfter: b.teamRunsAfter,
    teamWicketsAfter: b.teamWicketsAfter,
    teamOversAfter: b.teamOversAfter,
    crrAfter: b.crrAfter,
    rrrAfter: b.rrrAfter,
    target: b.target,
    overCompleted: b.overCompleted,
    inningsCompleted: b.inningsCompleted,
    matchCompleted: b.matchCompleted,
    commentary: b.commentary ?? null,
    commentarySource: b.commentarySource || 'pending',
    eventTimestamp: b.eventTimestamp || b.createdAt,
  };
}

export const wsHub = new WsHub();
