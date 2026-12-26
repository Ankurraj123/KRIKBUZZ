import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import bcrypt from 'bcryptjs';
import WebSocket from 'ws';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-for-krikbuzz-live-automated-verification-2026';
process.env.MODERATION_FAIL_MODE = 'strict';

import { connectDB, disconnectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { wsHub, WsHub } from '../src/services/wsHub.js';
import { ensureDemoMatchExists, deliverBall } from '../src/services/matchService.js';
import { simulator } from '../src/services/simulator.js';
import { setGeminiGenerator } from '../src/services/geminiService.js';
import { resetChatRateLimits } from '../src/services/chatService.js';
import { User } from '../src/models/User.js';
import { Match } from '../src/models/Match.js';
import { Ball } from '../src/models/Ball.js';
import { ChatMessage } from '../src/models/ChatMessage.js';
import { Prediction } from '../src/models/Prediction.js';

let mongod;
let server;
let baseUrl;
let wsBaseUrl;
let adminToken;
let fanToken;
let fan2Token;
let fan3Token;

async function api(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

function openWs(matchId, since = 0) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`${wsBaseUrl}/ws?matchId=${encodeURIComponent(matchId)}&since=${since}`);
    const messages = [];
    ws.on('message', (raw) => {
      const parsed = JSON.parse(raw.toString());
      messages.push({ ...parsed, receivedAt: Date.now() });
    });
    ws.once('open', () => resolve({ ws, messages }));
    ws.once('error', reject);
  });
}

function waitFor(predicate, timeoutMs = 4000, intervalMs = 15) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      if (predicate()) return resolve();
      if (Date.now() - start > timeoutMs) return reject(new Error('waitFor timed out'));
      setTimeout(check, intervalMs);
    };
    check();
  });
}

test.before(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri());
  await ensureDemoMatchExists('demo');

  // Ensure indexes are built before running concurrent unique-constraint tests
  await User.init();
  await Ball.init();
  await Prediction.init();
  await ChatMessage.init();

  // Seed a real admin securely directly in DB (never via public signup)
  const adminHash = await bcrypt.hash('AdminPass#1234', 10);
  await User.create({
    name: 'Test Admin',
    email: 'admin@krikbuzz.live',
    passwordHash: adminHash,
    role: 'admin',
  });

  // Configure deterministic mock Gemini generator for repeatable AI tests
  setGeminiGenerator(async ({ prompt, systemInstruction }) => {
    if (systemInstruction.includes('content moderator')) {
      const abusive = /hate_token|abusive_slur/i.test(prompt);
      return JSON.stringify({
        allowed: !abusive,
        reason: abusive ? 'Detected abusive content.' : null,
      });
    }
    if (systemInstruction.includes('commentator')) {
      await new Promise((r) => setTimeout(r, 120)); // Simulate slow AI call to prove WS is NOT blocked
      return 'Brilliant delivery followed live in the stadium!';
    }
    if (systemInstruction.includes('factual cricket match analyst')) {
      // Echo back grounded facts from prompt cleanly
      if (prompt.toLowerCase().includes('weather')) {
        return 'Available match data is insufficient to provide weather details.';
      }
      const scoreMatch = prompt.match(/"score":\s*"([^"]+)"/);
      return `Verified score from MongoDB is ${scoreMatch ? scoreMatch[1] : 'unknown'}.`;
    }
    return 'ok';
  });

  const app = createApp();
  server = http.createServer(app);
  wsHub.attach(server);

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
  wsBaseUrl = `ws://127.0.0.1:${port}`;
});

test.after(async () => {
  simulator.stop();
  wsHub.close();
  if (server) await new Promise((resolve) => server.close(resolve));
  await disconnectDB();
  if (mongod) await mongod.stop();
});

test('1. Health endpoint returns { status: "ok" }', async () => {
  const res = await api('/api/health');
  assert.equal(res.status, 200);
  assert.deepEqual(res.data, { status: 'ok' });
});

test('2. Signup & login hash passwords, issue JWTs, and force public signup role="fan"', async () => {
  const s1 = await api('/api/auth/signup', {
    method: 'POST',
    body: { name: 'Fan One', email: 'fan1@test.com', password: 'password123', role: 'admin' },
  });
  assert.equal(s1.status, 201);
  assert.ok(s1.data.token);
  assert.equal(s1.data.user.role, 'fan', 'Public signup MUST ignore role:"admin"');
  fanToken = s1.data.token;

  const dbUser = await User.findOne({ email: 'fan1@test.com' }).select('+passwordHash');
  assert.notEqual(dbUser.passwordHash, 'password123');
  assert.ok(await bcrypt.compare('password123', dbUser.passwordHash));

  const s2 = await api('/api/auth/signup', {
    method: 'POST',
    body: { name: 'Fan Two', email: 'fan2@test.com', password: 'password123' },
  });
  fan2Token = s2.data.token;

  const s3 = await api('/api/auth/signup', {
    method: 'POST',
    body: { name: 'Fan Three', email: 'fan3@test.com', password: 'password123' },
  });
  fan3Token = s3.data.token;

  const loginRes = await api('/api/auth/login', {
    method: 'POST',
    body: { email: 'admin@krikbuzz.live', password: 'AdminPass#1234' },
  });
  assert.equal(loginRes.status, 200);
  assert.equal(loginRes.data.user.role, 'admin');
  adminToken = loginRes.data.token;
});

test('3. Invalid or missing JWT is rejected with 401', async () => {
  const r1 = await api('/api/auth/me');
  assert.equal(r1.status, 401);
  const r2 = await api('/api/auth/me', { token: 'not.a.valid.jwt' });
  assert.equal(r2.status, 401);
});

test('4. Fan cannot call admin simulator endpoint (403); admin succeeds (201)', async () => {
  const fanTry = await api('/api/matches/demo/simulate', {
    method: 'POST',
    token: fanToken,
    body: { outcome: '4' },
  });
  assert.equal(fanTry.status, 403);

  const adminTry = await api('/api/matches/demo/simulate', {
    method: 'POST',
    token: adminToken,
    body: { outcome: '4' },
  });
  assert.equal(adminTry.status, 201);
  assert.equal(adminTry.data.seq, 1);
  assert.equal(adminTry.data.ball.runs, 4);
});

test('5. GET /api/matches returns demo match', async () => {
  const res = await api('/api/matches');
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.data.matches));
  assert.ok(res.data.matches.some((m) => m.id === 'demo'));
});

test('6 & 7. Ball persistence, wide/no-ball handling, and strict sequence ordering', async () => {
  // Delivery 2: wide (+1 run, NOT legal ball -> over stays 0.1)
  const w = await api('/api/matches/demo/simulate', {
    method: 'POST',
    token: adminToken,
    body: { outcome: 'WD' },
  });
  assert.equal(w.data.seq, 2);
  assert.equal(w.data.ball.legalBall, false);
  assert.equal(w.data.ball.teamOversAfter, '0.1');

  // Delivery 3: no-ball with 2 batter runs (+3 runs, NOT legal ball -> over stays 0.1)
  const nb = await api('/api/matches/demo/simulate', {
    method: 'POST',
    token: adminToken,
    body: { extraType: 'no-ball', batterRuns: 2 },
  });
  assert.equal(nb.data.seq, 3);
  assert.equal(nb.data.ball.legalBall, false);
  assert.equal(nb.data.ball.runs, 3);
  assert.equal(nb.data.ball.teamOversAfter, '0.1');

  // Verify balls?since=1 returns seq 2 and 3 in ascending order
  const replay = await api('/api/matches/demo/balls?since=1');
  assert.equal(replay.status, 200);
  assert.deepEqual(
    replay.data.balls.map((b) => b.seq),
    [2, 3]
  );
  assert.equal(nb.data.ball.teamRunsAfter, 8); // 4 + 1(wd) + 3(nb+2)
});

test('8. Reconnect replay delivers missed balls in order before live balls with zero duplicates', async () => {
  // Client reconnects from since=1 (missed seq 2 & 3)
  const client = await openWs('demo', 1);

  // Immediately push live ball #4 while client might still be replaying (race condition test)
  const livePush = api('/api/matches/demo/simulate', {
    method: 'POST',
    token: adminToken,
    body: { outcome: '1' },
  });

  await waitFor(() => client.messages.filter((m) => m.type === 'ball').length === 3);
  await livePush;

  const ballMsgs = client.messages.filter((m) => m.type === 'ball');
  assert.deepEqual(
    ballMsgs.map((m) => m.seq),
    [2, 3, 4]
  );
  assert.equal(new Set(ballMsgs.map((m) => m.seq)).size, 3, 'No duplicate balls allowed');

  client.ws.close();
});

test('9 & 10. 50 concurrent WebSocket clients receive ball within < 1000ms (non-blocked by slow AI)', async () => {
  const clientCount = 50;
  const clients = await Promise.all(
    Array.from({ length: clientCount }, () => openWs('demo', 4))
  );

  await Promise.all(
    clients.map((c) => waitFor(() => c.messages.some((m) => m.type === 'replay_complete'), 5000))
  );

  assert.equal(wsHub.getClientCount('demo'), 50);

  const sendStart = Date.now();
  const res = await api('/api/matches/demo/simulate', {
    method: 'POST',
    token: adminToken,
    body: { outcome: '6' },
  });
  const targetSeq = res.data.seq;
  assert.equal(targetSeq, 5);

  await Promise.all(
    clients.map((c) => waitFor(() => c.messages.some((m) => m.type === 'ball' && m.seq === targetSeq), 3000))
  );

  const latencies = clients.map((c) => {
    const msg = c.messages.find((m) => m.type === 'ball' && m.seq === targetSeq);
    return msg.receivedAt - sendStart;
  });
  const maxLatency = Math.max(...latencies);
  const avgLatency = Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length);
  const minLatency = Math.min(...latencies);
  console.log(
    `[PERF] 50 concurrent WS clients received seq #${targetSeq}: min=${minLatency}ms avg=${avgLatency}ms max=${maxLatency}ms`
  );

  assert.ok(maxLatency < 1000, `Expected max delivery latency < 1000ms, got ${maxLatency}ms`);

  // Verify async AI commentary arrives AFTER ball (never blocked ball delivery)
  await waitFor(
    () => clients[0].messages.some((m) => m.type === 'commentary' && m.seq === targetSeq),
    2000
  );

  clients.forEach((c) => c.ws.close());
});

test('11, 12, 13. Predictions: locking, concurrent duplicate prevention, scoring (10/3/0), leaderboard', async () => {
  // Over 1 already has deliveries -> prediction for Over 1 must be LOCKED (409)
  const lockedTry = await api('/api/matches/demo/predictions', {
    method: 'POST',
    token: fanToken,
    body: { innings: 1, over: 1, bucket: '6-10' },
  });
  assert.equal(lockedTry.status, 409);

  // Simultaneous duplicate requests for Over 2 by fan1 -> strictly ONE 201, rest 409
  const dupResults = await Promise.all([
    api('/api/matches/demo/predictions', {
      method: 'POST',
      token: fanToken,
      body: { innings: 1, over: 2, bucket: '6-10' },
    }),
    api('/api/matches/demo/predictions', {
      method: 'POST',
      token: fanToken,
      body: { innings: 1, over: 2, bucket: '6-10' },
    }),
    api('/api/matches/demo/predictions', {
      method: 'POST',
      token: fanToken,
      body: { innings: 1, over: 2, bucket: '6-10' },
    }),
  ]);
  const statuses = dupResults.map((r) => r.status).sort();
  assert.deepEqual(statuses, [201, 409, 409]);

  // fan2 picks adjacent '0-5', fan3 picks exact '11+'
  const p2 = await api('/api/matches/demo/predictions', {
    method: 'POST',
    token: fan2Token,
    body: { innings: 1, over: 2, bucket: '0-5' },
  });
  const p3 = await api('/api/matches/demo/predictions', {
    method: 'POST',
    token: fan3Token,
    body: { innings: 1, over: 2, bucket: '11+' },
  });
  assert.equal(p2.status, 201);
  assert.equal(p3.status, 201);

  // Complete Over 1 (so far 3 legal balls in Over 1: seq 1, 4, 5 -> need 3 more legal balls)
  for (let i = 0; i < 3; i += 1) {
    await api('/api/matches/demo/simulate', {
      method: 'POST',
      token: adminToken,
      body: { outcome: '1' },
    });
  }

  // Deliver Over 2: six 2-run balls = 12 runs => bucket '11+'
  for (let i = 0; i < 6; i += 1) {
    await api('/api/matches/demo/simulate', {
      method: 'POST',
      token: adminToken,
      body: { outcome: '2' },
    });
  }

  const lbRes = await api('/api/matches/demo/leaderboard');
  assert.equal(lbRes.status, 200);
  const byName = Object.fromEntries(lbRes.data.leaderboard.map((r) => [r.username, r.points]));
  assert.equal(byName['Fan Three'], 10, 'Exact bucket (11+) earns 10 points');
  assert.equal(byName['Fan One'], 3, 'Adjacent bucket (6-10 vs 11+) earns 3 points');
  assert.equal(byName['Fan Two'], 0, 'Non-adjacent bucket (0-5 vs 11+) earns 0 points');
});

test('14 & 15. Chat rate limiting (5/10s), AI moderation rejection (422), and fail-safe outage (503)', async () => {
  resetChatRateLimits();
  const listener = await openWs('demo', 0);
  await waitFor(() => listener.messages.some((m) => m.type === 'replay_complete'));

  // Abusive message -> 422 and NEVER broadcast or saved
  const bad = await api('/api/matches/demo/chat', {
    method: 'POST',
    token: fanToken,
    body: { text: 'hello hate_token everyone' },
  });
  assert.equal(bad.status, 422);
  const savedBad = await ChatMessage.findOne({ text: /hate_token/ });
  assert.equal(savedBad, null);

  // Send 5 valid messages -> all 201
  for (let i = 1; i <= 5; i += 1) {
    const ok = await api('/api/matches/demo/chat', {
      method: 'POST',
      token: fan2Token,
      body: { text: `Great shot #${i}!` },
    });
    assert.equal(ok.status, 201);
  }
  // 6th message within 10s -> 429
  const limited = await api('/api/matches/demo/chat', {
    method: 'POST',
    token: fan2Token,
    body: { text: 'Too fast!' },
  });
  assert.equal(limited.status, 429);

  // Verify rejected abusive message never appeared on WS
  await new Promise((r) => setTimeout(r, 100));
  const wsChats = listener.messages.filter((m) => m.type === 'chat');
  assert.equal(wsChats.length, 5);
  assert.ok(!wsChats.some((m) => m.message.text.includes('hate_token')));

  // Simulate Gemini moderation service outage -> 503 safe failure (NOT broadcast)
  resetChatRateLimits();
  setGeminiGenerator(async () => {
    throw new Error('Simulated Gemini outage');
  });
  const outage = await api('/api/matches/demo/chat', {
    method: 'POST',
    token: fan3Token,
    body: { text: 'Should fail safely' },
  });
  assert.equal(outage.status, 503);
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(listener.messages.filter((m) => m.type === 'chat').length, 5);

  listener.ws.close();
});

test('16. Ask the Match grounds answers in MongoDB stats and refuses missing facts', async () => {
  setGeminiGenerator(async ({ prompt, systemInstruction }) => {
    if (systemInstruction.includes('factual cricket match analyst')) {
      if (/weather/i.test(prompt)) {
        return 'The available match data is insufficient to answer about the weather.';
      }
      const m = prompt.match(/"score":\s*"([^"]+)"/);
      return `Verified live score from database: ${m?.[1]}`;
    }
    return 'Commentary line.';
  });

  const liveMatch = await api('/api/matches/demo');
  const expectedScore = liveMatch.data.match.teamA.score;

  const ans1 = await api('/api/matches/demo/ask', {
    method: 'POST',
    body: { question: 'What is the current score?' },
  });
  assert.equal(ans1.status, 200);
  assert.ok(ans1.data.answer.includes(expectedScore));

  const ans2 = await api('/api/matches/demo/ask', {
    method: 'POST',
    body: { question: 'What is the weather forecast tomorrow?' },
  });
  assert.equal(ans2.status, 200);
  assert.match(ans2.data.answer, /insufficient/i);
});

test('17. Simulator continuity: prevents duplicate starts and increases seq monotonically', async () => {
  const before = await api('/api/matches/demo');
  const seqBefore = before.data.match.lastSeq;

  await simulator.start('demo', 500);
  await simulator.start('demo', 500); // second call must be a no-op
  await new Promise((r) => setTimeout(r, 1250));
  simulator.stop();

  const after = await api('/api/matches/demo');
  assert.ok(after.data.match.lastSeq >= seqBefore + 2, `Expected seq to advance by >=2 from ${seqBefore}, got ${after.data.match.lastSeq}`);

  // Verify ball seqs strictly increase with no gaps or duplicates
  const allBalls = await Ball.find({ matchId: 'demo' }).sort({ seq: 1 }).lean();
  for (let i = 0; i < allBalls.length; i += 1) {
    assert.equal(allBalls[i].seq, i + 1);
  }
});

test('18 (G1). Two WsHub instances fan out broadcasts via pub/sub adapter', async () => {
  const subscribers = new Set();
  const makeBus = () => ({
    subscribe: async (_channel, handler) => {
      subscribers.add(handler);
    },
    publish: async (_channel, message) => {
      for (const h of subscribers) h(message);
    },
  });

  const hubA = new WsHub();
  const hubB = new WsHub();
  const serverB = http.createServer();
  hubB.attach(serverB);

  await hubA.initRedisPubSub(makeBus());
  await hubB.initRedisPubSub(makeBus());

  await new Promise((resolve) => serverB.listen(0, resolve));
  const portB = serverB.address().port;
  const connB = await new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://127.0.0.1:${portB}/ws?matchId=demo&since=999999`);
    const messages = [];
    ws.on('message', (raw) => messages.push(JSON.parse(raw.toString())));
    ws.once('open', () => resolve({ ws, messages }));
    ws.once('error', reject);
  });

  hubA.broadcastChat('demo', { id: 'pubsub-msg-1', userName: 'PeerFan', text: 'Cross-instance hello!' });
  await waitFor(
    () => connB.messages.some((m) => m.type === 'chat' && m.message?.id === 'pubsub-msg-1'),
    1500
  );

  connB.ws.close();
  hubA.close();
  hubB.close();
  await new Promise((resolve) => serverB.close(resolve));
});

test('19 (G2). AI innings summary with 3 highlights is generated and broadcast when innings ends', async () => {
  setGeminiGenerator(async ({ systemInstruction }) => {
    if (systemInstruction.includes('3 "highlights"')) {
      return JSON.stringify({
        summary: 'India posted a competitive total at the end of Innings 1.',
        highlights: [
          'Explosive powerplay scoring set the tempo early.',
          'Middle-order boundary hitting kept the run rate high.',
          'Bowlers claimed regular wickets to restrict the finish.',
        ],
      });
    }
    return 'Commentary line.';
  });

  // Set wickets to 9 on demo match so next wicket ends innings 1
  await Match.updateOne({ matchId: 'demo' }, { $set: { currentInnings: 1, 'teamA.wickets': 9 } });
  const listener = await openWs('demo', 999999);

  const res = await deliverBall('demo', { outcome: 'W' });
  assert.equal(res.ball.inningsCompleted, true);

  await waitFor(
    () => listener.messages.some((m) => m.type === 'innings_summary' && m.innings === 1),
    3000
  );

  const summaryEv = listener.messages.find((m) => m.type === 'innings_summary' && m.innings === 1);
  assert.ok(summaryEv.summary);
  assert.equal(summaryEv.highlights.length, 3);
  assert.equal(summaryEv.source, 'gemini');

  listener.ws.close();
});
