/**
 * Pure deterministic cricket rules & state engine.
 * Guarantees scorecard consistency, proper wide/no-ball handling,
 * legal-ball over progression, and continuous looping for the always-live demo match.
 */

export const DEMO_SQUADS = {
  teamA: {
    code: 'IND',
    name: 'India',
    shortName: 'IND',
    flag: '🇮🇳',
    color: '#1d4ed8',
    accent: '#60a5fa',
    batters: [
      'Rohit Sharma (c)',
      'Yashasvi Jaiswal',
      'Virat Kohli',
      'Suryakumar Yadav',
      'Hardik Pandya',
      'Rishabh Pant (wk)',
      'Ravindra Jadeja',
      'Axar Patel',
      'Kuldeep Yadav',
      'Jasprit Bumrah',
      'Arshdeep Singh',
    ],
    bowlers: [
      'Mitchell Starc',
      'Josh Hazlewood',
      'Pat Cummins (c)',
      'Adam Zampa',
      'Glenn Maxwell',
    ],
  },
  teamB: {
    code: 'AUS',
    name: 'Australia',
    shortName: 'AUS',
    flag: '🇦🇺',
    color: '#ca8a04',
    accent: '#facc15',
    batters: [
      'Travis Head',
      'Mitchell Marsh (c)',
      'David Warner',
      'Glenn Maxwell',
      'Marcus Stoinis',
      'Tim David',
      'Josh Inglis (wk)',
      'Pat Cummins',
      'Mitchell Starc',
      'Adam Zampa',
      'Josh Hazlewood',
    ],
    bowlers: [
      'Jasprit Bumrah',
      'Arshdeep Singh',
      'Hardik Pandya',
      'Axar Patel',
      'Kuldeep Yadav',
    ],
  },
};

export function formatOvers(legalBalls) {
  const ov = Math.floor(legalBalls / 6);
  const b = legalBalls % 6;
  return `${ov}.${b}`;
}

export function calcRunRate(runs, legalBalls) {
  if (legalBalls <= 0) return '0.00';
  return (runs / (legalBalls / 6)).toFixed(2);
}

export function calcStrikeRate(runs, balls) {
  if (balls <= 0) return '0.0';
  return ((runs / balls) * 100).toFixed(1);
}

function makeBattingLineup(names, innings) {
  return names.map((name, idx) => ({
    id: `i${innings}-bat-${idx}`,
    name,
    runs: 0,
    balls: 0,
    fours: 0,
    sixes: 0,
    sr: '0.0',
    isOut: false,
    batting: idx < 2,
    onStrike: idx === 0,
    status: idx < 2 ? 'not out' : 'yet to bat',
    innings,
  }));
}

function makeBowlingLineup(names, innings) {
  return names.map((name, idx) => ({
    id: `i${innings}-bwl-${idx}`,
    name,
    legalBalls: 0,
    overs: '0.0',
    maidens: 0,
    runs: 0,
    wickets: 0,
    dots: 0,
    wides: 0,
    noBalls: 0,
    economy: '0.00',
    active: idx === 0,
    innings,
  }));
}

function makeTeamSnapshot(meta, battingFirst) {
  return {
    code: meta.code,
    name: meta.name,
    shortName: meta.shortName,
    flag: meta.flag,
    color: meta.color,
    accent: meta.accent,
    runs: 0,
    wickets: 0,
    legalBalls: 0,
    overs: '0.0',
    score: '0/0',
    crr: '0.00',
    rrr: null,
    target: null,
    extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0, total: 0 },
    battingFirst,
  };
}

export function createDemoMatchDoc(matchId = 'demo', prevLastSeq = 0, nextCycle = 1, lastResult = '') {
  const inn1Bat = makeBattingLineup(DEMO_SQUADS.teamA.batters, 1);
  const inn1Bwl = makeBowlingLineup(DEMO_SQUADS.teamA.bowlers, 1);
  const inn2Bat = makeBattingLineup(DEMO_SQUADS.teamB.batters, 2);
  const inn2Bwl = makeBowlingLineup(DEMO_SQUADS.teamB.bowlers, 2);

  return {
    matchId,
    series: `Krikbuzz Always-Live Arena · T20I (Match #${nextCycle})`,
    format: 'T20I',
    maxOvers: 20,
    category: 'india-men',
    status: 'live',
    statusText: lastResult
      ? `LIVE · ${lastResult} | New match started: India batting`
      : 'LIVE · Match in progress — India won the toss and elected to bat',
    venue: 'Wankhede Stadium, Mumbai',
    toss: 'India won the toss and elected to bat',
    isFeatured: matchId === 'demo',
    alwaysLive: matchId === 'demo',
    lastSeq: prevLastSeq,
    cycle: nextCycle,
    currentInnings: 1,
    currentOver: 1,
    ballsInCurrentOver: 0,
    innings1Summary: { runs: 0, wickets: 0, overs: '0.0', legalBalls: 0, extrasTotal: 0 },
    teamA: makeTeamSnapshot(DEMO_SQUADS.teamA, true),
    teamB: makeTeamSnapshot(DEMO_SQUADS.teamB, false),
    recentBalls: [],
    partnership: {
      runs: 0,
      balls: 0,
      batters: `${DEMO_SQUADS.teamA.batters[0].split(' ')[0]} & ${DEMO_SQUADS.teamA.batters[1].split(' ')[0]}`,
    },
    winProbability: { IND: 50, AUS: 50 },
    strikerIndex: 0,
    nonStrikerIndex: 1,
    nextBatterIndex: 2,
    currentBowlerIndex: 0,
    innings1Batting: inn1Bat,
    innings1Bowling: inn1Bwl,
    innings2Batting: inn2Bat,
    innings2Bowling: inn2Bwl,
    fallOfWickets: [],
    lastResult,
  };
}

const WICKET_KINDS = ['caught', 'bowled', 'lbw', 'caught behind', 'caught in the deep'];

export function pickRandomDelivery() {
  const r = Math.random();
  if (r < 0.24) return { batterRuns: 0, extraType: 'none', extraRuns: 0, wicket: false };
  if (r < 0.50) return { batterRuns: 1, extraType: 'none', extraRuns: 0, wicket: false };
  if (r < 0.62) return { batterRuns: 2, extraType: 'none', extraRuns: 0, wicket: false };
  if (r < 0.65) return { batterRuns: 3, extraType: 'none', extraRuns: 0, wicket: false };
  if (r < 0.78) return { batterRuns: 4, extraType: 'none', extraRuns: 0, wicket: false };
  if (r < 0.86) return { batterRuns: 6, extraType: 'none', extraRuns: 0, wicket: false };
  if (r < 0.91) return { batterRuns: 0, extraType: 'none', extraRuns: 0, wicket: true };
  if (r < 0.96) return { batterRuns: 0, extraType: 'wide', extraRuns: 1, wicket: false };
  // No-ball: 1 extra + occasional batter runs (0, 1, or 4)
  const nbBatter = Math.random() < 0.3 ? 4 : Math.random() < 0.5 ? 1 : 0;
  return { batterRuns: nbBatter, extraType: 'no-ball', extraRuns: 1, wicket: false };
}

export function normalizeManualOutcome(input = {}) {
  if (!input || typeof input !== 'object') return pickRandomDelivery();
  const label = String(input.outcome ?? input.label ?? '').trim().toUpperCase();
  if (label === 'W' || label === 'WICKET') {
    return { batterRuns: 0, extraType: 'none', extraRuns: 0, wicket: true };
  }
  if (label === 'WD' || label === 'WIDE') {
    const extra = Math.max(1, Number(input.extraRuns) || 1);
    return { batterRuns: 0, extraType: 'wide', extraRuns: extra, wicket: false };
  }
  if (label === 'NB' || label === 'NO-BALL' || label === 'NOBALL') {
    const bat = Math.max(0, Math.min(6, Number(input.batterRuns) || 0));
    return { batterRuns: bat, extraType: 'no-ball', extraRuns: 1, wicket: false };
  }
  if (input.extraType === 'wide') {
    return {
      batterRuns: 0,
      extraType: 'wide',
      extraRuns: Math.max(1, Number(input.extraRuns) || 1),
      wicket: false,
    };
  }
  if (input.extraType === 'no-ball') {
    return {
      batterRuns: Math.max(0, Math.min(6, Number(input.batterRuns) || 0)),
      extraType: 'no-ball',
      extraRuns: Math.max(1, Number(input.extraRuns) || 1),
      wicket: false,
    };
  }
  if (input.wicket === true) {
    return { batterRuns: 0, extraType: 'none', extraRuns: 0, wicket: true };
  }
  if (input.runs !== undefined || input.batterRuns !== undefined || label !== '') {
    const runsVal = Number(input.batterRuns ?? input.runs ?? label);
    if (!Number.isNaN(runsVal) && runsVal >= 0 && runsVal <= 6) {
      return { batterRuns: Math.floor(runsVal), extraType: 'none', extraRuns: 0, wicket: false };
    }
  }
  return pickRandomDelivery();
}

function computeWinProb(match, battingTeamKey) {
  if (match.currentInnings === 1) {
    const t = match.teamA;
    const rate = t.legalBalls > 0 ? t.runs / (t.legalBalls / 6) : 8;
    const score = Math.round(50 + (rate - 8) * 3 - t.wickets * 2.5);
    const a = Math.max(15, Math.min(85, score));
    return { [match.teamA.shortName]: a, [match.teamB.shortName]: 100 - a };
  }
  const chasing = match[battingTeamKey];
  const defending = match.teamA;
  const need = Math.max(0, (chasing.target || 0) - chasing.runs);
  const ballsLeft = Math.max(0, match.maxOvers * 6 - chasing.legalBalls);
  if (need === 0) {
    return { [chasing.shortName]: 100, [defending.shortName]: 0 };
  }
  if (ballsLeft === 0 || chasing.wickets >= 10) {
    return { [chasing.shortName]: 0, [defending.shortName]: 100 };
  }
  const rrr = (need / ballsLeft) * 6;
  const base = 60 - (rrr - 8.5) * 6 - chasing.wickets * 3;
  const cProb = Math.max(5, Math.min(95, Math.round(base)));
  return { [chasing.shortName]: cProb, [defending.shortName]: 100 - cProb };
}

/**
 * Applies a single delivery to the match state (mutating a cloned JS object)
 * and returns { updatedMatch, ballPayload, completedOverInfo, matchLooped }.
 */
export function applyDeliveryToMatch(matchDoc, outcomeInput) {
  const match = JSON.parse(JSON.stringify(matchDoc));
  const outcome = normalizeManualOutcome(outcomeInput);

  const innings = match.currentInnings;
  const battingKey = innings === 1 ? 'teamA' : 'teamB';
  const bowlingKey = innings === 1 ? 'teamB' : 'teamA';
  const batTeam = match[battingKey];
  const bowlTeam = match[bowlingKey];
  const battingArr = innings === 1 ? match.innings1Batting : match.innings2Batting;
  const bowlingArr = innings === 1 ? match.innings1Bowling : match.innings2Bowling;

  const striker = battingArr[match.strikerIndex] || battingArr[0];
  const nonStriker = battingArr[match.nonStrikerIndex] || battingArr[1];
  const bowler = bowlingArr[match.currentBowlerIndex] || bowlingArr[0];

  const isWide = outcome.extraType === 'wide';
  const isNoBall = outcome.extraType === 'no-ball';
  const legalBall = !isWide && !isNoBall;
  const batterRuns = isWide ? 0 : outcome.batterRuns;
  const extraRuns = outcome.extraRuns || 0;
  const totalRuns = batterRuns + extraRuns;
  const isWicket = outcome.wicket && legalBall;

  // Next monotonically increasing seq
  const nextSeq = (match.lastSeq || 0) + 1;
  match.lastSeq = nextSeq;

  const deliveryOver = match.currentOver; // 1-indexed
  const ballInOverBefore = match.ballsInCurrentOver; // 0..5
  const ballInOver = legalBall ? ballInOverBefore + 1 : ballInOverBefore + 1;

  // Update team totals
  batTeam.runs += totalRuns;
  if (isWide) {
    batTeam.extras.wides += extraRuns;
    batTeam.extras.total += extraRuns;
  } else if (isNoBall) {
    batTeam.extras.noBalls += extraRuns;
    batTeam.extras.total += extraRuns;
  }

  if (legalBall) {
    batTeam.legalBalls += 1;
    bowler.legalBalls += 1;
  }
  batTeam.overs = formatOvers(batTeam.legalBalls);
  bowler.overs = formatOvers(bowler.legalBalls);

  // Update bowler figures
  bowler.runs += totalRuns;
  if (isWide) bowler.wides += 1;
  if (isNoBall) bowler.noBalls += 1;
  if (legalBall && totalRuns === 0 && !isWicket) bowler.dots += 1;
  bowler.economy = calcRunRate(bowler.runs, bowler.legalBalls);

  // Update batter figures (wide does NOT count as ball faced; no-ball DOES count as ball faced)
  if (!isWide) {
    striker.balls += 1;
    striker.runs += batterRuns;
    if (batterRuns === 4) striker.fours += 1;
    if (batterRuns === 6) striker.sixes += 1;
    striker.sr = calcStrikeRate(striker.runs, striker.balls);
  }

  // Update partnership
  if (!isWide) {
    match.partnership.balls = (match.partnership.balls || 0) + 1;
  }
  match.partnership.runs = (match.partnership.runs || 0) + totalRuns;

  let dismissedBatter = null;
  let wicketKind = null;
  if (isWicket) {
    batTeam.wickets = Math.min(10, batTeam.wickets + 1);
    bowler.wickets += 1;
    wicketKind = WICKET_KINDS[nextSeq % WICKET_KINDS.length];
    dismissedBatter = striker.name;
    striker.isOut = true;
    striker.batting = false;
    striker.onStrike = false;
    striker.status = `${wicketKind} b ${bowler.name}`;

    match.fallOfWickets.push({
      innings,
      wicket: `${batTeam.wickets}-${batTeam.runs}`,
      player: striker.name,
      over: batTeam.overs,
      cycle: match.cycle,
    });

    // Bring in next batter if not all out
    if (batTeam.wickets < 10 && match.nextBatterIndex < battingArr.length) {
      const incoming = battingArr[match.nextBatterIndex];
      incoming.batting = true;
      incoming.onStrike = true;
      incoming.status = 'not out';
      match.strikerIndex = match.nextBatterIndex;
      match.nextBatterIndex += 1;
    }

    match.partnership = {
      runs: 0,
      balls: 0,
      batters: `${(battingArr[match.strikerIndex]?.name || '').split(' ')[0]} & ${(battingArr[match.nonStrikerIndex]?.name || '').split(' ')[0]}`,
    };
  }

  batTeam.score = `${batTeam.runs}/${batTeam.wickets}`;
  batTeam.crr = calcRunRate(batTeam.runs, batTeam.legalBalls);

  // Label & outcomeType
  let label = String(totalRuns);
  let outcomeType = 'normal';
  if (isWicket) {
    label = 'W';
    outcomeType = 'wicket';
  } else if (isWide) {
    label = extraRuns > 1 ? `${extraRuns}Wd` : 'Wd';
    outcomeType = 'wide';
  } else if (isNoBall) {
    label = batterRuns > 0 ? `${totalRuns}Nb` : 'Nb';
    outcomeType = 'no-ball';
  } else if (batterRuns === 6) {
    label = '6';
    outcomeType = 'six';
  } else if (batterRuns === 4) {
    label = '4';
    outcomeType = 'four';
  } else if (totalRuns === 0) {
    label = '0';
    outcomeType = 'dot';
  }

  const overNotation = legalBall
    ? formatOvers(batTeam.legalBalls)
    : `${Math.floor(batTeam.legalBalls / 6)}.${batTeam.legalBalls % 6}`;

  // Track recent balls (keep last 8)
  match.recentBalls = [...(match.recentBalls || []).slice(-7), label];

  // Check over completion (ONLY legal balls advance over count)
  let overCompleted = false;
  let completedOverInfo = null;
  if (legalBall) {
    match.ballsInCurrentOver += 1;
    if (match.ballsInCurrentOver >= 6) {
      overCompleted = true;
      completedOverInfo = {
        cycle: match.cycle,
        innings,
        over: deliveryOver,
      };
      match.ballsInCurrentOver = 0;
      match.currentOver += 1;
    }
  }

  // Strike rotation
  if (!isWicket && batterRuns % 2 === 1) {
    const tmp = match.strikerIndex;
    match.strikerIndex = match.nonStrikerIndex;
    match.nonStrikerIndex = tmp;
  }
  if (overCompleted) {
    const tmp = match.strikerIndex;
    match.strikerIndex = match.nonStrikerIndex;
    match.nonStrikerIndex = tmp;
    // Rotate bowler
    bowlingArr.forEach((b) => { b.active = false; });
    match.currentBowlerIndex = (match.currentBowlerIndex + 1) % bowlingArr.length;
    bowlingArr[match.currentBowlerIndex].active = true;
  }

  // Sync onStrike flags cleanly
  battingArr.forEach((b, idx) => {
    b.onStrike = b.batting && idx === match.strikerIndex;
  });

  // Update required run rate in 2nd innings
  const maxLegalBalls = match.maxOvers * 6;
  let inningsCompleted = false;
  let matchCompleted = false;

  if (innings === 2 && batTeam.target) {
    const need = Math.max(0, batTeam.target - batTeam.runs);
    const ballsLeft = Math.max(0, maxLegalBalls - batTeam.legalBalls);
    batTeam.rrr = ballsLeft > 0 ? ((need / ballsLeft) * 6).toFixed(2) : '0.00';
    if (need === 0) {
      matchCompleted = true;
      inningsCompleted = true;
      match.lastResult = `${batTeam.name} won by ${10 - batTeam.wickets} wickets`;
      match.statusText = `LIVE · ${match.lastResult}`;
    } else if (batTeam.wickets >= 10 || batTeam.legalBalls >= maxLegalBalls) {
      matchCompleted = true;
      inningsCompleted = true;
      const diff = (batTeam.target - 1) - batTeam.runs;
      match.lastResult =
        diff === 0
          ? 'Match tied!'
          : `${bowlTeam.name} won by ${diff} run${diff === 1 ? '' : 's'}`;
      match.statusText = `LIVE · ${match.lastResult}`;
    } else {
      match.statusText = `LIVE · ${batTeam.name} need ${need} run${need === 1 ? '' : 's'} in ${ballsLeft} ball${ballsLeft === 1 ? '' : 's'}`;
    }
  } else if (innings === 1) {
    if (batTeam.wickets >= 10 || batTeam.legalBalls >= maxLegalBalls) {
      inningsCompleted = true;
      match.innings1Summary = {
        runs: batTeam.runs,
        wickets: batTeam.wickets,
        overs: batTeam.overs,
        legalBalls: batTeam.legalBalls,
        extrasTotal: batTeam.extras.total,
      };
      match.statusText = `LIVE · Innings break — ${batTeam.name} ${batTeam.score} (${batTeam.overs}). Target: ${batTeam.runs + 1}`;
    } else {
      match.statusText = `LIVE · ${batTeam.name} ${batTeam.score} (${batTeam.overs} ov) · CRR ${batTeam.crr}`;
    }
  }

  match.winProbability = computeWinProb(match, battingKey);

  const ballPayload = {
    matchId: match.matchId,
    seq: nextSeq,
    cycle: match.cycle,
    innings,
    over: deliveryOver,
    ballInOver,
    overNotation,
    legalBall,
    batter: striker.name,
    nonStriker: nonStriker.name,
    bowler: bowler.name,
    battingTeam: batTeam.name,
    bowlingTeam: bowlTeam.name,
    batterRuns,
    extraType: outcome.extraType,
    extraRuns,
    runs: totalRuns,
    label,
    outcomeType,
    wicket: isWicket,
    wicketKind,
    dismissedBatter,
    teamRunsAfter: batTeam.runs,
    teamWicketsAfter: batTeam.wickets,
    teamOversAfter: batTeam.overs,
    crrAfter: batTeam.crr,
    rrrAfter: batTeam.rrr || null,
    target: batTeam.target || null,
    overCompleted,
    inningsCompleted,
    matchCompleted,
    commentary: null,
    commentarySource: 'pending',
    eventTimestamp: new Date().toISOString(),
  };

  // Handle innings transition or always-live loop AFTER snapshotting the ball payload
  let matchLooped = false;
  if (inningsCompleted && !matchCompleted) {
    match.currentInnings = 2;
    match.currentOver = 1;
    match.ballsInCurrentOver = 0;
    match.strikerIndex = 0;
    match.nonStrikerIndex = 1;
    match.nextBatterIndex = 2;
    match.currentBowlerIndex = 0;
    match.teamB.target = match.teamA.runs + 1;
    match.teamB.rrr = calcRunRate(match.teamB.target, maxLegalBalls);
    match.recentBalls = [];
    match.partnership = {
      runs: 0,
      balls: 0,
      batters: `${match.innings2Batting[0].name.split(' ')[0]} & ${match.innings2Batting[1].name.split(' ')[0]}`,
    };
    match.statusText = `LIVE · 2nd Innings — ${match.teamB.name} need ${match.teamB.target} runs in ${maxLegalBalls} balls`;
  } else if (matchCompleted && match.alwaysLive) {
    matchLooped = true;
    const prevResult = match.lastResult;
    const restarted = createDemoMatchDoc(match.matchId, nextSeq, match.cycle + 1, prevResult);
    return {
      updatedMatch: restarted,
      ballPayload,
      completedOverInfo,
      matchLooped,
    };
  } else if (matchCompleted && !match.alwaysLive) {
    match.status = 'completed';
  }

  return {
    updatedMatch: match,
    ballPayload,
    completedOverInfo,
    matchLooped,
  };
}
