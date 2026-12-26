import { Match } from '../models/Match.js';
import { Ball } from '../models/Ball.js';

/**
 * Computes deterministic, verified cricket statistics directly from MongoDB.
 * Gemini receives ONLY this object as the numerical source of truth.
 */
export async function buildVerifiedMatchFacts(matchId) {
  const match = await Match.findOne({ matchId }).lean();
  if (!match) return null;

  const balls = await Ball.find({ matchId, cycle: match.cycle }).sort({ seq: 1 }).lean();
  const totalAllTimeBalls = await Ball.countDocuments({ matchId });

  const innings = match.currentInnings;
  const battingKey = innings === 1 ? 'teamA' : 'teamB';
  const bowlingKey = innings === 1 ? 'teamB' : 'teamA';
  const battingSide = match[battingKey];
  const bowlingSide = match[bowlingKey];
  const battingList = innings === 1 ? match.innings1Batting : match.innings2Batting;
  const bowlingList = innings === 1 ? match.innings1Bowling : match.innings2Bowling;

  const inningsBalls = balls.filter((b) => b.innings === innings);
  const fours = inningsBalls.filter((b) => b.batterRuns === 4).length;
  const sixes = inningsBalls.filter((b) => b.batterRuns === 6).length;
  const dots = inningsBalls.filter((b) => b.legalBall && b.runs === 0 && !b.wicket).length;
  const legalBallsCount = inningsBalls.filter((b) => b.legalBall).length;

  const activeBatters = battingList
    .filter((b) => b.batting)
    .map((b) => ({
      name: b.name,
      runs: b.runs,
      balls: b.balls,
      fours: b.fours,
      sixes: b.sixes,
      sr: b.sr,
      onStrike: b.onStrike,
    }));

  const sortedBatters = [...battingList].filter((b) => b.balls > 0 || b.runs > 0).sort((a, b) => b.runs - a.runs);
  const topScorer = sortedBatters[0]
    ? {
        name: sortedBatters[0].name,
        runs: sortedBatters[0].runs,
        balls: sortedBatters[0].balls,
        fours: sortedBatters[0].fours,
        sixes: sortedBatters[0].sixes,
        sr: sortedBatters[0].sr,
        status: sortedBatters[0].status,
      }
    : null;

  const sortedBowlers = [...bowlingList]
    .filter((b) => b.legalBalls > 0 || b.runs > 0)
    .sort((a, b) => b.wickets - a.wickets || a.runs - b.runs);
  const topBowler = sortedBowlers[0]
    ? {
        name: sortedBowlers[0].name,
        wickets: sortedBowlers[0].wickets,
        runs: sortedBowlers[0].runs,
        overs: sortedBowlers[0].overs,
        economy: sortedBowlers[0].economy,
        wides: sortedBowlers[0].wides,
        noBalls: sortedBowlers[0].noBalls,
      }
    : null;

  const last5 = balls.slice(-5).map((b) => ({
    seq: b.seq,
    over: b.overNotation,
    batter: b.batter,
    bowler: b.bowler,
    label: b.label,
    runs: b.runs,
    wicket: b.wicket,
  }));

  // Compute over-by-over totals deterministically from balls
  const overMap = new Map();
  for (const b of inningsBalls) {
    const existing = overMap.get(b.over) || { over: b.over, runs: 0, wickets: 0, extras: 0 };
    existing.runs += b.runs;
    if (b.wicket) existing.wickets += 1;
    existing.extras += b.extraRuns || 0;
    overMap.set(b.over, existing);
  }
  const overSummary = [...overMap.values()].sort((a, b) => a.over - b.over);

  return {
    matchId: match.matchId,
    matchTitle: `${match.teamA.name} vs ${match.teamB.name}`,
    series: match.series,
    format: match.format,
    venue: match.venue,
    toss: match.toss,
    status: match.status,
    statusText: match.statusText,
    cycle: match.cycle,
    currentInnings: innings,
    currentOver: match.currentOver,
    totalBallsRecorded: totalAllTimeBalls,
    ballsInCurrentCycle: balls.length,
    battingTeam: {
      name: battingSide.name,
      shortName: battingSide.shortName,
      score: battingSide.score,
      runs: battingSide.runs,
      wickets: battingSide.wickets,
      overs: battingSide.overs,
      crr: battingSide.crr,
      rrr: battingSide.rrr,
      target: battingSide.target,
    },
    bowlingTeam: {
      name: bowlingSide.name,
      shortName: bowlingSide.shortName,
    },
    innings1Summary: match.currentInnings === 2 ? match.innings1Summary : null,
    partnership: match.partnership,
    activeBatters,
    topScorer,
    topBowler,
    extras: battingSide.extras,
    boundaries: { fours, sixes },
    dotBalls: dots,
    dotBallPct: legalBallsCount > 0 ? `${((dots / legalBallsCount) * 100).toFixed(1)}%` : '0.0%',
    fallOfWickets: (match.fallOfWickets || []).filter(
      (f) => f.cycle === match.cycle && f.innings === innings
    ),
    recentDeliveries: last5,
    overSummary,
  };
}
