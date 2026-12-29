import test from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-for-krikbuzz-live-automated-verification-2026';

import { connectDB, disconnectDB } from '../src/config/db.js';
import {
  ensureDemoMatchExists,
  deliverBall,
  reconcileMatchSeq,
} from '../src/services/matchService.js';
import { MatchSimulator } from '../src/services/simulator.js';
import { setGeminiGenerator } from '../src/services/geminiService.js';
import { Match } from '../src/models/Match.js';
import { Ball } from '../src/models/Ball.js';
import { DistributedLock } from '../src/models/DistributedLock.js';
import { createDemoMatchDoc } from '../src/services/cricketEngine.js';

let mongod;

async function resetMatchState(matchId = 'demo', lastSeq = 0) {
  await Ball.deleteMany({ matchId });
  await Match.deleteMany({ matchId });
  await DistributedLock.deleteMany({});
  await Match.create(createDemoMatchDoc(matchId, lastSeq, 1, ''));
}

function makeBallDoc(matchId, seq) {
  return {
    matchId,
    seq,
    cycle: 1,
    innings: 1,
    over: 1,
    ballInOver: 1,
    overNotation: '0.1',
    legalBall: true,
    batter: 'Rohit Sharma (c)',
    nonStriker: 'Yashasvi Jaiswal',
    bowler: 'Mitchell Starc',
    battingTeam: 'India',
    bowlingTeam: 'Australia',
    batterRuns: 1,
    extraType: 'none',
    extraRuns: 0,
    runs: 1,
    label: '1',
    outcomeType: 'normal',
    teamRunsAfter: 1,
    teamWicketsAfter: 0,
    teamOversAfter: '0.1',
    crrAfter: '6.00',
  };
}

test.before(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri());
  await Match.init();
  await Ball.init();
  await DistributedLock.init();

  setGeminiGenerator(async () => 'Automated test commentary.');
});

test.after(async () => {
  await disconnectDB();
  if (mongod) {
    await mongod.stop();
  }
});

test('1. Recovers from production-like stale lastSeq (25873) when ball 25874 already exists', async () => {
  await resetMatchState('demo', 25873);
  await Ball.create(makeBallDoc('demo', 25874));

  const healed = await ensureDemoMatchExists('demo');
  assert.equal(healed.lastSeq, 25874);

  const delivered = await deliverBall('demo', { outcome: '4' });
  assert.equal(delivered.ball.seq, 25875);
  assert.equal(delivered.match.lastSeq, 25875);

  const persisted = await Ball.findOne({ matchId: 'demo', seq: 25875 }).lean();
  assert.ok(persisted);
  assert.equal(persisted.label, '4');
});

test('2. Duplicate-key collision during delivery advances past existing seq without endless retry', async () => {
  await resetMatchState('demo', 100);
  // Simulate an orphaned/pre-existing ball at seq 101 while Match.lastSeq is still 100
  await Ball.create(makeBallDoc('demo', 101));

  const delivered = await deliverBall('demo', { outcome: '6' });
  assert.equal(delivered.ball.seq, 102);
  assert.equal(delivered.match.lastSeq, 102);

  const count = await Ball.countDocuments({ matchId: 'demo' });
  assert.equal(count, 2);
});

test('3. reconcileMatchSeq never lowers lastSeq below persisted ball seq or current lastSeq', async () => {
  await resetMatchState('demo', 50);
  await Ball.create(makeBallDoc('demo', 55));

  const seqAfter = await reconcileMatchSeq('demo', 10);
  assert.equal(seqAfter, 55);

  const matchDoc = await Match.findOne({ matchId: 'demo' }).lean();
  assert.equal(matchDoc.lastSeq, 55);
});

test('4. Concurrent deliverBall calls allocate strictly unique contiguous sequences', async () => {
  await resetMatchState('demo', 0);

  const total = 15;
  const results = await Promise.all(
    Array.from({ length: total }, () => deliverBall('demo', { outcome: '1' }))
  );

  const seqs = results.map((r) => r.ball.seq).sort((a, b) => a - b);
  assert.deepEqual(
    seqs,
    Array.from({ length: total }, (_, i) => i + 1)
  );

  const matchDoc = await Match.findOne({ matchId: 'demo' }).lean();
  assert.equal(matchDoc.lastSeq, total);

  const persistedBalls = await Ball.find({ matchId: 'demo' }).sort({ seq: 1 }).lean();
  assert.equal(persistedBalls.length, total);
});

test('5. Multiple simulator instances elect one leader and fail over cleanly on stop/restart', async () => {
  await resetMatchState('demo', 0);

  const simA = new MatchSimulator({ instanceId: 'sim-A', leaseMs: 1500 });
  const simB = new MatchSimulator({ instanceId: 'sim-B', leaseMs: 1500 });

  await simA.start('demo', 500);
  await simB.start('demo', 500);

  await new Promise((r) => setTimeout(r, 1700));

  const statusA = simA.getStatus();
  const statusB = simB.getStatus();
  const totalDelivered = statusA.ballsDelivered + statusB.ballsDelivered;
  assert.ok(totalDelivered >= 2, `Expected >=2 balls delivered, got ${totalDelivered}`);
  // Only one instance should have been the active leader
  assert.ok(
    (statusA.ballsDelivered > 0 && statusB.ballsDelivered === 0) ||
      (statusB.ballsDelivered > 0 && statusA.ballsDelivered === 0),
    `Expected exactly one leader to deliver balls, got A=${statusA.ballsDelivered}, B=${statusB.ballsDelivered}`
  );

  // Stop the active leader (simulating graceful shutdown / restart) and verify standby takes over
  const leader = statusA.ballsDelivered > 0 ? simA : simB;
  const standby = leader === simA ? simB : simA;
  leader.stop();

  const seqAtFailover = (await Match.findOne({ matchId: 'demo' }).lean()).lastSeq;
  await new Promise((r) => setTimeout(r, 1300));
  standby.stop();

  assert.ok(
    standby.getStatus().ballsDelivered >= 1,
    'Standby simulator should take over after leader stops'
  );

  const finalMatch = await Match.findOne({ matchId: 'demo' }).lean();
  assert.ok(finalMatch.lastSeq > seqAtFailover);

  // Verify strict monotonic sequence with zero duplicates or gaps
  const allBalls = await Ball.find({ matchId: 'demo' }).sort({ seq: 1 }).lean();
  assert.equal(allBalls.length, finalMatch.lastSeq);
  for (let i = 0; i < allBalls.length; i += 1) {
    assert.equal(allBalls[i].seq, i + 1);
  }
});
