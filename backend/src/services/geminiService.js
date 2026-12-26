import { env } from '../config/env.js';

/**
 * Server-side Gemini API integration.
 * Keeps GEMINI_API_KEY strictly on the backend and enforces timeouts/safe error handling.
 * Supports dependency injection (`customGenerator`) in tests without hitting the network.
 */

let customGenerator = null;

export function setGeminiGenerator(fn) {
  customGenerator = fn;
}

export async function callGemini(prompt, { systemInstruction = '', temperature = 0.3, maxOutputTokens = 256 } = {}) {
  if (customGenerator) {
    return customGenerator({ prompt, systemInstruction, temperature, maxOutputTokens });
  }
  if (!env.geminiApiKey) {
    const err = new Error('GEMINI_API_KEY is not configured on the server.');
    err.code = 'GEMINI_NOT_CONFIGURED';
    throw err;
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.geminiModel)}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.geminiTimeoutMs);

  try {
    const body = {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature,
        maxOutputTokens,
      },
    };
    if (systemInstruction) {
      body.systemInstruction = { parts: [{ text: systemInstruction }] };
    }

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      const err = new Error(`Gemini API HTTP ${res.status}: ${errText.slice(0, 200)}`);
      err.code = 'GEMINI_HTTP_ERROR';
      throw err;
    }

    const data = await res.json();
    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim() || '';

    if (!text) {
      const err = new Error('Gemini returned an empty response.');
      err.code = 'GEMINI_EMPTY';
      throw err;
    }
    return text;
  } finally {
    clearTimeout(timeout);
  }
}

export function buildFallbackCommentary(ball) {
  if (ball.wicket) {
    return `OUT! ${ball.bowler} removes ${ball.dismissedBatter || ball.batter} (${ball.wicketKind || 'wicket'}). ${ball.battingTeam} ${ball.teamRunsAfter}/${ball.teamWicketsAfter}.`;
  }
  if (ball.extraType === 'wide') {
    return `Wide ball from ${ball.bowler} — ${ball.extraRuns} extra run added to ${ball.battingTeam}.`;
  }
  if (ball.extraType === 'no-ball') {
    return `No-ball by ${ball.bowler}! ${ball.runs} total runs added and an extra delivery to come.`;
  }
  if (ball.batterRuns === 6) {
    return `SIX! ${ball.batter} sends ${ball.bowler} high over the ropes — ${ball.teamRunsAfter}/${ball.teamWicketsAfter}.`;
  }
  if (ball.batterRuns === 4) {
    return `FOUR! Crisp strike by ${ball.batter} off ${ball.bowler} races to the boundary.`;
  }
  if (ball.batterRuns === 0) {
    return `Dot ball — ${ball.bowler} keeps it tight against ${ball.batter}.`;
  }
  return `${ball.batter} picks up ${ball.batterRuns} run${ball.batterRuns === 1 ? '' : 's'} off ${ball.bowler}.`;
}

/**
 * A. Generate strictly ONE line of commentary from ball data only.
 */
export async function generateBallCommentary(ball) {
  try {
    const prompt = [
      'Write exactly ONE concise, exciting cricket commentary line (max 24 words) using ONLY these verified ball facts. Do not invent any players, speeds, or extra facts.',
      JSON.stringify({
        over: ball.overNotation,
        batter: ball.batter,
        bowler: ball.bowler,
        battingTeam: ball.battingTeam,
        runs: ball.runs,
        batterRuns: ball.batterRuns,
        extraType: ball.extraType,
        extraRuns: ball.extraRuns,
        wicket: ball.wicket,
        wicketKind: ball.wicketKind,
        dismissedBatter: ball.dismissedBatter,
        scoreAfter: `${ball.teamRunsAfter}/${ball.teamWicketsAfter}`,
        oversAfter: ball.teamOversAfter,
      }),
    ].join('\n');

    const line = await callGemini(prompt, {
      systemInstruction: 'You are a cricket commentator. Reply with a single plain-text sentence only.',
      temperature: 0.5,
      maxOutputTokens: 80,
    });
    const cleaned = line.replace(/\s+/g, ' ').trim();
    return { text: cleaned, source: 'gemini' };
  } catch {
    return { text: buildFallbackCommentary(ball), source: 'fallback' };
  }
}

/**
 * B. Grounded Ask the Match answer using verified MongoDB stats only.
 */
export async function generateGroundedMatchAnswer(question, verifiedFacts) {
  try {
    const prompt = [
      `Question: ${question}`,
      '',
      'Verified Match Facts (SOURCE OF TRUTH — DO NOT INVENT ANY NUMBERS):',
      JSON.stringify(verifiedFacts, null, 2),
      '',
      'Rules:',
      '1. Answer strictly using the verified match facts above.',
      '2. Never fabricate a statistic, player, venue detail, or historical record.',
      '3. If the requested fact is not present in the JSON above, explicitly state that the available match data is insufficient to answer that question.',
      '4. Keep the response concise and accurate.',
    ].join('\n');

    const answer = await callGemini(prompt, {
      systemInstruction:
        'You are a factual cricket match analyst. Only cite numbers present in the supplied Verified Match Facts JSON.',
      temperature: 0.1,
      maxOutputTokens: 320,
    });

    return { answer, source: 'gemini' };
  } catch (err) {
    // Deterministic grounded fallback when Gemini is unavailable or not configured
    return {
      answer: buildDeterministicAnswerFromFacts(question, verifiedFacts),
      source: err.code === 'GEMINI_NOT_CONFIGURED' ? 'deterministic-no-key' : 'deterministic-fallback',
    };
  }
}

export function buildDeterministicAnswerFromFacts(question, facts) {
  const q = String(question || '').toLowerCase();

  // Explicitly refuse out-of-scope / unavailable data questions (weather, pitch history, future match, etc.)
  const unavailableKeywords = ['weather', 'pitch report', 'crowd', 'attendance', 'umpire', 'salary', 'world cup 2011', 'next week', 'forecast', 'humidity', 'rain'];
  if (unavailableKeywords.some((kw) => q.includes(kw))) {
    return `I don't have enough data in the stored match records to answer "${question}". Only live scorecard, delivery, partnership, run-rate, and wicket statistics from MongoDB are available.`;
  }

  if (facts.totalBallsRecorded === 0) {
    return `No deliveries have been recorded yet for ${facts.matchTitle} (${facts.status}). There is insufficient match data to compute that statistic.`;
  }

  if (q.includes('top scorer') || q.includes('highest') || q.includes('most runs')) {
    if (!facts.topScorer) {
      return 'Insufficient batting data in the match database to determine a top scorer yet.';
    }
    return `Based on stored match data, the top scorer is ${facts.topScorer.name} with ${facts.topScorer.runs} runs off ${facts.topScorer.balls} balls (${facts.topScorer.fours} fours, ${facts.topScorer.sixes} sixes, SR ${facts.topScorer.sr}).`;
  }

  if (q.includes('run rate') || q.includes('crr') || q.includes('rrr') || q.includes('required')) {
    const rrrText = facts.battingTeam.rrr
      ? ` Required run rate is ${facts.battingTeam.rrr} for a target of ${facts.battingTeam.target}.`
      : '';
    return `${facts.battingTeam.name} has a current run rate (CRR) of ${facts.battingTeam.crr} (${facts.battingTeam.score} in ${facts.battingTeam.overs} overs).${rrrText}`;
  }

  if (q.includes('wicket')) {
    return `${facts.battingTeam.wickets} wicket(s) have fallen in the current innings (${facts.battingTeam.score} in ${facts.battingTeam.overs} overs).${facts.fallOfWickets.length ? ` Fall of wickets: ${facts.fallOfWickets.map((f) => `${f.wicket} (${f.player}, ${f.over})`).join(', ')}.` : ''}`;
  }

  if (q.includes('partnership') || q.includes('crease')) {
    return `The current partnership is ${facts.partnership.runs} runs off ${facts.partnership.balls} balls (${facts.partnership.batters}).`;
  }

  if (q.includes('bowler') || q.includes('bowling') || q.includes('most wickets')) {
    if (!facts.topBowler) {
      return 'Insufficient bowling data in the match database yet.';
    }
    return `Top bowler in the current innings is ${facts.topBowler.name} with ${facts.topBowler.wickets}/${facts.topBowler.runs} in ${facts.topBowler.overs} overs (Economy ${facts.topBowler.economy}).`;
  }

  if (q.includes('extra') || q.includes('wide') || q.includes('no-ball') || q.includes('no ball')) {
    const ex = facts.extras;
    return `Extras in the current innings total ${ex.total} (wides: ${ex.wides}, no-balls: ${ex.noBalls}, byes: ${ex.byes}, leg-byes: ${ex.legByes}).`;
  }

  if (q.includes('score') || q.includes('how many runs')) {
    return `${facts.battingTeam.name} is on ${facts.battingTeam.score} after ${facts.battingTeam.overs} overs (CRR ${facts.battingTeam.crr}). Total recorded deliveries in this match: ${facts.totalBallsRecorded}.`;
  }

  if (q.includes('boundar') || q.includes('four') || q.includes('six')) {
    return `In the current cycle innings so far, batters have hit ${facts.boundaries.fours} four(s) and ${facts.boundaries.sixes} six(es).`;
  }

  return `Verified stats for ${facts.matchTitle}: ${facts.battingTeam.name} ${facts.battingTeam.score} (${facts.battingTeam.overs} ov, CRR ${facts.battingTeam.crr}), top scorer ${facts.topScorer ? `${facts.topScorer.name} (${facts.topScorer.runs})` : 'N/A'}, ${facts.totalBallsRecorded} ball(s) stored in MongoDB. (Gemini API key not configured on server; showing deterministic summary.)`;
}

// Local deterministic abusive/profane pattern check (fast guard + fallback)
const ABUSIVE_PATTERNS = [
  /\b(idiot|moron|stupid\s+fool|bastard|asshole|fuck(?:ing|er)?|shit(?:ty)?|bitch|slut|whore|retard(?:ed)?|dickhead|motherfucker|cunt)\b/i,
  /\b(kill\s+yourself|kys|i\s+will\s+kill\s+you|go\s+die)\b/i,
];

export function localModerationCheck(text) {
  const flagged = ABUSIVE_PATTERNS.some((rx) => rx.test(text));
  return { allowed: !flagged, reason: flagged ? 'Message contains abusive or offensive language.' : null };
}

/**
 * C. Moderate Fan Chat message.
 * Returns { allowed: boolean, reason?: string, provider: 'gemini'|'local' }.
 * Throws error with status 503 if Gemini fails and MODERATION_FAIL_MODE === 'strict'.
 */
export async function moderateChatMessage(text) {
  // Fast deterministic pre-check for obvious abuse/harassment
  const local = localModerationCheck(text);
  if (!local.allowed) {
    return { allowed: false, reason: local.reason, provider: 'local' };
  }

  // If Gemini is not configured and fail mode is fallback, allow local-passed messages
  if (!env.geminiApiKey && !customGenerator) {
    return { allowed: true, reason: null, provider: 'local' };
  }

  try {
    const prompt = [
      'Classify whether the following live sports fan chat message is safe to broadcast.',
      'Reject hate speech, slurs, harassment, threats, explicit profanity, or severe personal abuse.',
      'Allow normal sports banter, excitement, cheering, and respectful criticism.',
      `Message: ${JSON.stringify(text)}`,
      'Respond strictly with valid JSON: {"allowed": true|false, "reason": "short reason or null"}',
    ].join('\n');

    const raw = await callGemini(prompt, {
      systemInstruction: 'You are a strict JSON content moderator. Output ONLY JSON.',
      temperature: 0,
      maxOutputTokens: 80,
    });

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Moderation response was not valid JSON.');
    }
    const parsed = JSON.parse(jsonMatch[0]);
    if (typeof parsed.allowed !== 'boolean') {
      throw new Error('Moderation JSON missing boolean "allowed".');
    }
    return {
      allowed: parsed.allowed,
      reason: parsed.allowed ? null : parsed.reason || 'Message flagged as abusive by AI moderation.',
      provider: 'gemini',
    };
  } catch (err) {
    if (env.moderationFailMode === 'fallback') {
      return { allowed: true, reason: null, provider: 'local' };
    }
    const serviceErr = new Error('Chat moderation service temporarily unavailable. Message was not sent.');
    serviceErr.status = 503;
    serviceErr.cause = err;
    throw serviceErr;
  }
}

/**
 * G2: Generate an AI innings summary with 3 grounded highlights when an innings ends.
 */
export function buildDeterministicInningsSummary(snapshot) {
  const topBatter = [...(snapshot.batting || [])].sort((a, b) => b.runs - a.runs)[0];
  const topBowler = [...(snapshot.bowling || [])].sort(
    (a, b) => b.wickets - a.wickets || a.runs - b.runs
  )[0];
  const summary = `${snapshot.teamName} finished Innings ${snapshot.innings} at ${snapshot.score} in ${snapshot.overs} overs (CRR ${snapshot.crr}).`;
  const highlights = [
    topBatter && topBatter.balls > 0
      ? `Top batter: ${topBatter.name} scored ${topBatter.runs} off ${topBatter.balls} balls (${topBatter.fours}x4, ${topBatter.sixes}x6).`
      : `${snapshot.teamName} posted ${snapshot.score} in ${snapshot.overs} overs.`,
    topBowler && (topBowler.legalBalls > 0 || topBowler.runs > 0)
      ? `Lead bowler: ${topBowler.name} returned ${topBowler.wickets}/${topBowler.runs} in ${topBowler.overs} overs (Econ ${topBowler.economy}).`
      : `Bowling unit conceded ${snapshot.extrasTotal || 0} extra(s) in the innings.`,
    `Innings totals: ${snapshot.foursTotal || 0} four(s), ${snapshot.sixesTotal || 0} six(es), and ${snapshot.extrasTotal || 0} extra(s).`,
  ];
  return { summary, highlights, source: 'deterministic-fallback' };
}

export async function generateInningsSummary(snapshot) {
  const fallback = buildDeterministicInningsSummary(snapshot);
  try {
    const prompt = [
      'Summarize the completed cricket innings using ONLY the verified facts below.',
      'Return strictly valid JSON: {"summary": "1-2 sentence overview", "highlights": ["highlight 1", "highlight 2", "highlight 3"]}.',
      'Every highlight MUST cite exact numbers from the JSON and never invent stats.',
      JSON.stringify(snapshot, null, 2),
    ].join('\n');

    const raw = await callGemini(prompt, {
      systemInstruction:
        'You are a factual cricket analyst. Output ONLY JSON with "summary" and an array of exactly 3 "highlights".',
      temperature: 0.2,
      maxOutputTokens: 300,
    });

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid JSON from Gemini');
    const parsed = JSON.parse(jsonMatch[0]);
    const highlights = Array.isArray(parsed.highlights)
      ? parsed.highlights.map((h) => String(h).trim()).filter(Boolean).slice(0, 3)
      : [];
    if (!parsed.summary || highlights.length < 3) {
      return fallback;
    }
    return {
      summary: String(parsed.summary).trim(),
      highlights,
      source: 'gemini',
    };
  } catch {
    return fallback;
  }
}
