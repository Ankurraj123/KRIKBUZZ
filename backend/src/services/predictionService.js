import { Prediction } from '../models/Prediction.js';
import { Match } from '../models/Match.js';
import { Ball } from '../models/Ball.js';
import { HttpError } from '../middleware/errorHandler.js';

export const VALID_BUCKETS = ['0-5', '6-10', '11+'];

export function runsToBucket(runs) {
  if (runs <= 5) return '0-5';
  if (runs <= 10) return '6-10';
  return '11+';
}

export function calculatePredictionPoints(predictedBucket, actualRuns) {
  const actualBucket = runsToBucket(actualRuns);
  if (predictedBucket === actualBucket) return { points: 10, actualBucket };

  const idxA = VALID_BUCKETS.indexOf(predictedBucket);
  const idxB = VALID_BUCKETS.indexOf(actualBucket);
  if (idxA !== -1 && idxB !== -1 && Math.abs(idxA - idxB) === 1) {
    return { points: 3, actualBucket };
  }
  return { points: 0, actualBucket };
}

export async function submitPrediction({ user, matchId, innings, over, bucket }) {
  if (!VALID_BUCKETS.includes(bucket)) {
    throw new HttpError(400, `Invalid bucket "${bucket}". Must be one of: ${VALID_BUCKETS.join(', ')}.`);
  }

  const parsedInnings = Number(innings);
  const parsedOver = Number(over);
  if (![1, 2].includes(parsedInnings)) {
    throw new HttpError(400, 'innings must be 1 or 2.');
  }
  if (!Number.isInteger(parsedOver) || parsedOver < 1) {
    throw new HttpError(400, 'over must be a positive integer.');
  }

  const match = await Match.findOne({ matchId }).lean();
  if (!match) {
    throw new HttpError(404, `Match "${matchId}" not found.`);
  }
  if (match.status !== 'live') {
    throw new HttpError(409, 'Predictions are only accepted for live matches.');
  }
  if (parsedOver > match.maxOvers) {
    throw new HttpError(400, `over cannot exceed ${match.maxOvers} for this match.`);
  }

  // Enforce locking once an innings/over has passed or started
  if (parsedInnings < match.currentInnings) {
    throw new HttpError(409, `Innings ${parsedInnings} is already complete.`);
  }
  if (parsedInnings === match.currentInnings) {
    if (parsedOver < match.currentOver) {
      throw new HttpError(409, `Over ${parsedOver} has already completed and is locked.`);
    }
    if (parsedOver === match.currentOver && match.ballsInCurrentOver > 0) {
      throw new HttpError(409, `Over ${parsedOver} has already begun and predictions are locked.`);
    }
    // Double-check persisted deliveries to guard against race conditions
    const started = await Ball.exists({
      matchId,
      cycle: match.cycle,
      innings: parsedInnings,
      over: parsedOver,
    });
    if (started) {
      throw new HttpError(409, `Over ${parsedOver} has already begun and predictions are locked.`);
    }
  }

  try {
    const doc = await Prediction.create({
      userId: user._id,
      userName: user.name,
      matchId,
      cycle: match.cycle,
      innings: parsedInnings,
      over: parsedOver,
      bucket,
      status: 'open',
    });
    return {
      id: String(doc._id),
      matchId: doc.matchId,
      cycle: doc.cycle,
      innings: doc.innings,
      over: doc.over,
      bucket: doc.bucket,
      status: doc.status,
      points: doc.points,
      createdAt: doc.createdAt,
    };
  } catch (err) {
    if (err.code === 11000) {
      throw new HttpError(
        409,
        `You have already submitted a prediction for innings ${parsedInnings}, over ${parsedOver}.`
      );
    }
    throw err;
  }
}

/**
 * Lock all open predictions as soon as the first ball of an over is delivered.
 */
export async function lockOverPredictions(matchId, cycle, innings, over) {
  await Prediction.updateMany(
    { matchId, cycle, innings, over, status: 'open' },
    { $set: { status: 'locked', lockedAt: new Date() } }
  );
}

/**
 * Score all predictions for a completed over deterministically from stored balls.
 */
export async function scoreCompletedOver(matchId, cycle, innings, over) {
  const overBalls = await Ball.find({ matchId, cycle, innings, over }).lean();
  const actualRuns = overBalls.reduce((sum, b) => sum + (b.runs || 0), 0);
  const preds = await Prediction.find({
    matchId,
    cycle,
    innings,
    over,
    status: { $in: ['open', 'locked'] },
  });

  if (preds.length === 0) return { scoredCount: 0, actualRuns, actualBucket: runsToBucket(actualRuns) };

  const now = new Date();
  const bulkOps = preds.map((p) => {
    const { points, actualBucket } = calculatePredictionPoints(p.bucket, actualRuns);
    return {
      updateOne: {
        filter: { _id: p._id, status: { $in: ['open', 'locked'] } },
        update: {
          $set: {
            status: 'scored',
            actualRuns,
            actualBucket,
            points,
            lockedAt: p.lockedAt || now,
            scoredAt: now,
          },
        },
      },
    };
  });

  await Prediction.bulkWrite(bulkOps);
  return { scoredCount: preds.length, actualRuns, actualBucket: runsToBucket(actualRuns) };
}

export async function getUserPredictions(userId, matchId) {
  const query = { userId };
  if (matchId) query.matchId = matchId;
  const rows = await Prediction.find(query).sort({ createdAt: -1 }).limit(50).lean();
  return rows.map((p) => ({
    id: String(p._id),
    matchId: p.matchId,
    cycle: p.cycle,
    innings: p.innings,
    over: p.over,
    bucket: p.bucket,
    status: p.status,
    actualRuns: p.actualRuns,
    actualBucket: p.actualBucket,
    points: p.points,
    createdAt: p.createdAt,
  }));
}

export async function getMatchLeaderboard(matchId) {
  const rows = await Prediction.aggregate([
    { $match: { matchId } },
    {
      $group: {
        _id: '$userId',
        userName: { $last: '$userName' },
        points: { $sum: '$points' },
        totalPredictions: { $sum: 1 },
        scoredPredictions: {
          $sum: { $cond: [{ $eq: ['$status', 'scored'] }, 1, 0] },
        },
        exactHits: {
          $sum: { $cond: [{ $eq: ['$points', 10] }, 1, 0] },
        },
        adjacentHits: {
          $sum: { $cond: [{ $eq: ['$points', 3] }, 1, 0] },
        },
      },
    },
    { $sort: { points: -1, exactHits: -1, userName: 1 } },
    { $limit: 50 },
  ]);

  return rows.map((row, idx) => {
    const accuracy =
      row.scoredPredictions > 0
        ? `${Math.round(((row.exactHits + row.adjacentHits) / row.scoredPredictions) * 100)}%`
        : '0%';
    const badge =
      row.points >= 50
        ? 'Grandmaster'
        : row.points >= 25
          ? 'Pro Analyst'
          : row.points >= 10
            ? 'Rising Star'
            : 'Fan';
    return {
      id: String(row._id),
      userId: String(row._id),
      rank: idx + 1,
      username: row.userName,
      avatar: row.userName.slice(0, 2).toUpperCase(),
      points: row.points,
      totalPredictions: row.totalPredictions,
      scoredPredictions: row.scoredPredictions,
      exactHits: row.exactHits,
      adjacentHits: row.adjacentHits,
      accuracy,
      streak: row.exactHits,
      badge,
    };
  });
}
