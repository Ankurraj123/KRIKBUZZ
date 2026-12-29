import crypto from 'crypto';
import { Match } from '../models/Match.js';
import { Ball } from '../models/Ball.js';
import { createDemoMatchDoc, applyDeliveryToMatch } from './cricketEngine.js';
import { wsHub, formatBallForWire } from './wsHub.js';
import { generateBallCommentary, generateInningsSummary } from './geminiService.js';
import { lockOverPredictions, scoreCompletedOver } from './predictionService.js';
import { acquireMutexWithWait, releaseLease } from './lockService.js';

const MAX_DELIVERY_ATTEMPTS = 5;

function isDuplicateKeyError(err) {
  return Boolean(
    err && (err.code === 11000 || err.code === 11001 || /E11000/i.test(err.message || ''))
  );
}

function sanitizeMatchForUpdate(doc) {
  const { _id, __v, createdAt, updatedAt, ...rest } = doc;
  return rest;
}

/**
 * Ensures Match.lastSeq is never lower than `minSeq` or the highest persisted Ball.seq.
 */
export async function reconcileMatchSeq(matchId, minSeq = 0) {
  const maxBall = await Ball.findOne({ matchId }).sort({ seq: -1 }).select({ seq: 1 }).lean();
  const targetSeq = Math.max(Number(minSeq) || 0, maxBall?.seq || 0);
  if (targetSeq <= 0) return 0;

  const updated = await Match.findOneAndUpdate(
    { matchId, lastSeq: { $lt: targetSeq } },
    { $set: { lastSeq: targetSeq } },
    { new: true, lean: true }
  );
  if (updated) return updated.lastSeq;

  const current = await Match.findOne({ matchId }).select({ lastSeq: 1 }).lean();
  return current?.lastSeq || targetSeq;
}

// Per-match mutex so concurrent simulate requests never produce duplicate seq numbers
const matchLocks = new Map();

function withMatchLock(matchId, fn) {
  const prev = matchLocks.get(matchId) || Promise.resolve();
  const next = prev.then(fn, fn);
  matchLocks.set(matchId, next.catch(() => {}));
  return next;
}

export function serializeMatchForClient(m) {
  const innings = m.currentInnings || 1;
  const battingArr = innings === 1 ? m.innings1Batting : m.innings2Batting;
  const bowlingArr = innings === 1 ? m.innings1Bowling : m.innings2Bowling;
  const battingSide = innings === 1 ? m.teamA : m.teamB;

  const activeBatters = (battingArr || []).filter((b) => b.batting);
  const activeBowler = (bowlingArr || []).find((b) => b.active) || bowlingArr?.[0] || null;

  return {
    id: m.matchId,
    matchId: m.matchId,
    series: m.series,
    format: m.format,
    maxOvers: m.maxOvers,
    category: m.category,
    status: m.status,
    statusText: m.statusText,
    venue: m.venue,
    toss: m.toss,
    dateLabel: m.status === 'live' ? 'Live Backend' : m.status === 'upcoming' ? 'Upcoming' : 'Completed',
    isFeatured: m.isFeatured,
    alwaysLive: m.alwaysLive,
    lastSeq: m.lastSeq || 0,
    cycle: m.cycle || 1,
    currentInnings: m.currentInnings,
    currentOver: m.currentOver,
    ballsInCurrentOver: m.ballsInCurrentOver,
    inningsLabel: m.currentInnings === 2 ? '2nd Innings' : '1st Innings',
    teamA: m.teamA,
    teamB: m.teamB,
    recentBalls: m.recentBalls || [],
    partnership: m.partnership,
    winProbability: m.winProbability || {},
    inningsSummaries: m.inningsSummaries || [],
    lastResult: m.lastResult || '',
    scorecard: {
      activeBatters,
      activeBowler,
      batting: (battingArr || []).filter((b) => b.balls > 0 || b.batting || b.isOut),
      yetToBat: (battingArr || []).filter((b) => !b.batting && !b.isOut && b.balls === 0).map((b) => b.name),
      bowling: (bowlingArr || []).filter((b) => b.legalBalls > 0 || b.runs > 0 || b.active),
      fallOfWickets: (m.fallOfWickets || []).filter(
        (f) => f.cycle === m.cycle && f.innings === innings
      ),
      inningsStats: {
        extras: `${battingSide?.extras?.total || 0} (w ${battingSide?.extras?.wides || 0}, nb ${battingSide?.extras?.noBalls || 0}, b ${battingSide?.extras?.byes || 0}, lb ${battingSide?.extras?.legByes || 0})`,
        powerplay: `${battingSide?.score || '0/0'} (${battingSide?.overs || '0.0'} ov)`,
        lastFiveOvers: `Cycle #${m.cycle || 1}`,
        projectedScore:
          battingSide?.legalBalls > 0
            ? `${Math.round((battingSide.runs / battingSide.legalBalls) * (m.maxOvers * 6))}`
            : '—',
        highestPartnership: m.partnership ? `${m.partnership.runs} (${m.partnership.batters})` : '—',
        foursTotal: (battingArr || []).reduce((s, b) => s + (b.fours || 0), 0),
        sixesTotal: (battingArr || []).reduce((s, b) => s + (b.sixes || 0), 0),
        dotBallPct: '—',
        overByOver: [],
      },
    },
  };
}

export async function ensureDemoMatchExists(matchId = 'demo') {
  const maxBall = await Ball.findOne({ matchId }).sort({ seq: -1 }).select({ seq: 1 }).lean();
  const maxSeq = maxBall?.seq || 0;

  let existing = await Match.findOne({ matchId });
  if (existing) {
    if ((existing.lastSeq || 0) < maxSeq) {
      await reconcileMatchSeq(matchId, maxSeq);
      existing = await Match.findOne({ matchId });
    }
    return existing;
  }

  const doc = createDemoMatchDoc(matchId, maxSeq, 1, '');
  try {
    return await Match.create(doc);
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      return Match.findOne({ matchId });
    }
    throw err;
  }
}

export async function getAllMatches() {
  const matches = await Match.find().sort({ isFeatured: -1, createdAt: 1 }).lean();
  return matches.map(serializeMatchForClient);
}

export async function getMatchById(matchId) {
  const match = await Match.findOne({ matchId }).lean();
  if (!match) return null;
  return serializeMatchForClient(match);
}

export async function getBallsSince(matchId, since = 0) {
  const parsed = Number(since);
  const safeSince = Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
  const balls = await Ball.find({
    matchId,
    seq: { $gt: safeSince },
  })
    .sort({ seq: 1 })
    .lean();
  return balls.map(formatBallForWire);
}

/**
 * Fires async Gemini commentary generation WITHOUT blocking the simulator or WebSocket ball delivery.
 */
function dispatchAsyncCommentary(ballDoc) {
  setImmediate(async () => {
    try {
      const { text, source } = await generateBallCommentary(ballDoc);
      await Ball.updateOne(
        { matchId: ballDoc.matchId, seq: ballDoc.seq },
        { $set: { commentary: text, commentarySource: source } }
      );
      wsHub.broadcastCommentary(ballDoc.matchId, ballDoc.seq, text, source);
    } catch (err) {
      if (process.env.NODE_ENV !== 'test') {
        console.error('[Async Commentary Error]', err.message);
      }
    }
  });
}

function buildInningsSnapshot(matchDoc, innings) {
  const side = innings === 1 ? matchDoc.teamA : matchDoc.teamB;
  const batting = (innings === 1 ? matchDoc.innings1Batting : matchDoc.innings2Batting) || [];
  const bowling = (innings === 1 ? matchDoc.innings1Bowling : matchDoc.innings2Bowling) || [];
  return {
    matchId: matchDoc.matchId,
    cycle: matchDoc.cycle,
    innings,
    teamName: side.name,
    score: side.score,
    overs: side.overs,
    crr: side.crr,
    extrasTotal: side.extras?.total || 0,
    foursTotal: batting.reduce((s, b) => s + (b.fours || 0), 0),
    sixesTotal: batting.reduce((s, b) => s + (b.sixes || 0), 0),
    batting: batting
      .filter((b) => b.balls > 0 || b.isOut)
      .map((b) => ({ name: b.name, runs: b.runs, balls: b.balls, fours: b.fours, sixes: b.sixes, sr: b.sr, status: b.status })),
    bowling: bowling
      .filter((b) => b.legalBalls > 0 || b.runs > 0)
      .map((b) => ({ name: b.name, overs: b.overs, runs: b.runs, wickets: b.wickets, economy: b.economy })),
  };
}

function dispatchAsyncInningsSummary(snapshot) {
  setImmediate(async () => {
    try {
      const { summary, highlights, source } = await generateInningsSummary(snapshot);
      const entry = {
        cycle: snapshot.cycle,
        innings: snapshot.innings,
        teamName: snapshot.teamName,
        score: snapshot.score,
        overs: snapshot.overs,
        summary,
        highlights,
        source,
        createdAt: new Date(),
      };
      await Match.updateOne(
        { matchId: snapshot.matchId },
        { $push: { inningsSummaries: { $each: [entry], $slice: -6 } } }
      );
      wsHub.broadcastInningsSummary(snapshot.matchId, entry);
    } catch (err) {
      if (process.env.NODE_ENV !== 'test') {
        console.error('[Async Innings Summary Error]', err.message);
      }
    }
  });
}

/**
 * Delivers one ball atomically (serialized per matchId), persists Ball & Match to MongoDB,
 * immediately broadcasts via native WebSocket BEFORE calling Gemini, locks/scores predictions,
 * and triggers non-blocking AI commentary.
 */
export function deliverBall(matchId, outcomeInput = null) {
  return withMatchLock(matchId, async () => {
    const lockKey = `deliver:${matchId}`;
    const lockOwner = crypto.randomUUID();
    const lockAcquired = await acquireMutexWithWait(lockKey, lockOwner, {
      leaseMs: 5000,
      waitMs: 2500,
      pollMs: 20,
    });

    try {
      let savedBall = null;
      let persistedMatch = null;
      let prevMatchSnapshot = null;
      let ballPayload = null;
      let completedOverInfo = null;
      let matchLooped = false;

      for (let attempt = 1; attempt <= MAX_DELIVERY_ATTEMPTS; attempt += 1) {
        let match = await Match.findOne({ matchId }).lean();
        if (!match) {
          if (matchId === 'demo') {
            match = (await ensureDemoMatchExists(matchId)).toObject();
          } else {
            const err = new Error(`Match "${matchId}" not found.`);
            err.status = 404;
            throw err;
          }
        }

        // Heal lastSeq if it fell behind persisted balls (e.g., after a crash)
        const maxBall = await Ball.findOne({ matchId }).sort({ seq: -1 }).select({ seq: 1 }).lean();
        const maxBallSeq = maxBall?.seq || 0;
        if ((match.lastSeq || 0) < maxBallSeq) {
          await reconcileMatchSeq(matchId, maxBallSeq);
          match = await Match.findOne({ matchId }).lean();
        }

        const delivery = applyDeliveryToMatch(match, outcomeInput);
        const expectedPrevSeq = match.lastSeq || 0;

        // Atomically claim the next sequence and persist match state via CAS on lastSeq
        const claimed = await Match.findOneAndUpdate(
          { matchId, lastSeq: expectedPrevSeq },
          { $set: sanitizeMatchForUpdate(delivery.updatedMatch) },
          { new: true, lean: true }
        );

        if (!claimed) {
          // Another process advanced the match concurrently; retry with fresh state
          continue;
        }

        try {
          savedBall = await Ball.create(delivery.ballPayload);
          persistedMatch = claimed;
          prevMatchSnapshot = match;
          ballPayload = delivery.ballPayload;
          completedOverInfo = delivery.completedOverInfo;
          matchLooped = delivery.matchLooped;
          break;
        } catch (err) {
          if (isDuplicateKeyError(err)) {
            // Advance lastSeq past the conflicting seq so we never retry the same seq
            await reconcileMatchSeq(matchId, delivery.ballPayload.seq);
            continue;
          }
          throw err;
        }
      }

      if (!savedBall || !persistedMatch) {
        const err = new Error(
          `Failed to allocate unique ball sequence for match "${matchId}" after ${MAX_DELIVERY_ATTEMPTS} attempts.`
        );
        err.status = 409;
        throw err;
      }

      // Broadcast IMMEDIATELY to all connected WebSocket clients (<1s latency, never blocked by Gemini)
      wsHub.broadcastBall(matchId, savedBall);
      wsHub.broadcastMatchUpdate(matchId, serializeMatchForClient(persistedMatch));

      // Lock predictions as soon as an over starts, and score when an over completes
      try {
        await lockOverPredictions(matchId, ballPayload.cycle, ballPayload.innings, ballPayload.over);
        if (completedOverInfo) {
          await scoreCompletedOver(
            matchId,
            completedOverInfo.cycle,
            completedOverInfo.innings,
            completedOverInfo.over
          );
        }
      } catch (err) {
        if (process.env.NODE_ENV !== 'test') {
          console.error('[Prediction Hook Error]', err.message);
        }
      }

      // Async non-blocking Gemini commentary
      dispatchAsyncCommentary(savedBall.toObject());

      // G2: Async non-blocking AI innings summary with 3 highlights when an innings ends
      if (ballPayload.inningsCompleted) {
        const snapshot = buildInningsSnapshot(prevMatchSnapshot, ballPayload.innings);
        dispatchAsyncInningsSummary(snapshot);
      }

      return {
        ball: formatBallForWire(savedBall),
        match: serializeMatchForClient(persistedMatch),
        matchLooped,
      };
    } finally {
      if (lockAcquired) {
        await releaseLease(lockKey, lockOwner).catch(() => {});
      }
    }
  });
}
