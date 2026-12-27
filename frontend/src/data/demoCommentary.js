/**
 * SAMPLE / DEMO COMMENTARY, CHAT, PREDICTIONS, AND AI RESPONSES.
 */

export const INITIAL_COMMENTARY = {
  'ind-aus-t20-1': [
    {
      id: 'c-17-6',
      over: '17.0',
      runs: '1',
      type: 'normal',
      title: '1 run · Pat Cummins to Hardik Pandya',
      text: 'Yorker-length delivery tucked toward mid-on. They sprint a sharp single to keep Hardik on strike for the next over. 28 needed from 18!',
      timestamp: 'Just now',
    },
    {
      id: 'c-16-5',
      over: '16.5',
      runs: '2',
      type: 'normal',
      title: '2 runs · Pat Cummins to Hardik Pandya',
      text: 'Full outside off, Hardik opens the face and places it between backward point and third man. Electric running between the wickets.',
      timestamp: '40s ago',
    },
    {
      id: 'c-16-4',
      over: '16.4',
      runs: '6',
      type: 'six',
      title: 'SIX! · Pat Cummins to Hardik Pandya',
      text: 'BOOM! Slower cutter sat up right in the arc and Pandya launches it 89 metres over deep mid-wicket! Wankhede erupts.',
      timestamp: '1m ago',
    },
    {
      id: 'c-16-3',
      over: '16.3',
      runs: '0',
      type: 'dot',
      title: 'No run · Pat Cummins to Hardik Pandya',
      text: 'Hard length hitting the splice of the bat, rolls right back to the bowler. Good comeback after the boundary.',
      timestamp: '2m ago',
    },
    {
      id: 'c-16-2',
      over: '16.2',
      runs: '4',
      type: 'four',
      title: 'FOUR! · Pat Cummins to Hardik Pandya',
      text: 'Width offered and punished! Screams past extra cover off the back foot before the sweeper can even turn.',
      timestamp: '3m ago',
    },
    {
      id: 'c-16-1',
      over: '16.1',
      runs: '1',
      type: 'normal',
      title: '1 run · Pat Cummins to Ravindra Jadeja',
      text: 'Guided down to deep third man with soft hands to rotate strike straightaway.',
      timestamp: '3m ago',
    },
    {
      id: 'c-15-6',
      over: '15.6',
      runs: '4',
      type: 'four',
      title: 'FOUR! · Mitchell Starc to Ravindra Jadeja',
      text: 'Too straight on the pads and Jadeja clips it fine of short fine leg. Valuable 11-run over for India.',
      timestamp: '5m ago',
    },
    {
      id: 'c-12-4',
      over: '12.4',
      runs: 'W',
      type: 'wicket',
      title: 'WICKET! · Adam Zampa to Virat Kohli',
      text: 'Kohli departs for a fluent 46 (30)! Tries to clear long-on against the wrong’un but Maxwell settles nicely under it.',
      timestamp: '12m ago',
    },
  ],
  'indw-engw-odi-2': [
    {
      id: 'wc-42-3',
      over: '42.3',
      runs: '0',
      type: 'dot',
      title: 'No run · Sophie Ecclestone to Harmanpreet Kaur',
      text: 'Flighted outside off, driven crisply straight to extra cover.',
      timestamp: 'Just now',
    },
    {
      id: 'wc-42-2',
      over: '42.2',
      runs: '1',
      type: 'normal',
      title: '1 run · Sophie Ecclestone to Richa Ghosh',
      text: 'Pushed gently to long-on for a comfortable single.',
      timestamp: '30s ago',
    },
    {
      id: 'wc-42-1',
      over: '42.1',
      runs: '4',
      type: 'four',
      title: 'FOUR! · Sophie Ecclestone to Richa Ghosh',
      text: 'Swept with authority! One bounce and into the vacant deep square leg rope.',
      timestamp: '1m ago',
    },
    {
      id: 'wc-41-6',
      over: '41.6',
      runs: '2',
      type: 'normal',
      title: '2 runs · Nat Sciver-Brunt to Harmanpreet Kaur',
      text: 'Whipped through mid-wicket, excellent placement brings a brace.',
      timestamp: '2m ago',
    },
  ],
  'sa-nz-test-1': [
    {
      id: 'tc-71-4',
      over: '71.4',
      runs: '0',
      type: 'dot',
      title: 'No run · Matt Henry to Temba Bavuma',
      text: 'Classic Test match leave outside off stump. Watchful and assured from the skipper.',
      timestamp: 'Just now',
    },
    {
      id: 'tc-71-3',
      over: '71.3',
      runs: '4',
      type: 'four',
      title: 'FOUR! · Matt Henry to Temba Bavuma',
      text: 'Glorious cover drive! Full half-volley leaning cleanly into the shot.',
      timestamp: '1m ago',
    },
    {
      id: 'tc-71-2',
      over: '71.2',
      runs: '0',
      type: 'dot',
      title: 'No run · Matt Henry to Temba Bavuma',
      text: 'Good length on fourth stump, solidly defended right under the eyes.',
      timestamp: '2m ago',
    },
  ],
};

export const SIMULATOR_BALL_EVENTS = [
  { runs: 0, label: '0', type: 'dot', text: 'Tight back-of-a-length delivery, defended straight back down the pitch.' },
  { runs: 1, label: '1', type: 'normal', text: 'Dropped into the gap at mid-wicket for a brisk single.' },
  { runs: 2, label: '2', type: 'normal', text: 'Worked square on the leg side, hard running turns one into two!' },
  { runs: 4, label: '4', type: 'four', text: 'CRACKING SHOT! Pierces the infield through extra cover for a racing boundary.' },
  { runs: 6, label: '6', type: 'six', text: 'MASSIVE SIX! Clean swing of the arms and it sails deep into the second tier!' },
  { runs: 1, label: '1', type: 'normal', text: 'Full toss squeezed to long-on; they cross quickly.' },
  { runs: 4, label: '4', type: 'four', text: 'Ramp shot over the keeper’s head — pure audacity and four more runs!' },
  { runs: 0, label: 'W', type: 'wicket', text: 'OUT! Caught in the deep going for the big hit. Huge swing in momentum!' },
];

export const INITIAL_PREDICTION_HISTORY = [
  {
    id: 'ph-1',
    match: 'IND vs AUS · 3rd T20I',
    over: 'Over 17',
    pick: '11+',
    actual: '14 runs',
    status: 'won',
    points: '+10',
    time: '3m ago',
  },
  {
    id: 'ph-2',
    match: 'IND vs AUS · 3rd T20I',
    over: 'Over 16',
    pick: '6-10',
    actual: '11 runs',
    status: 'won',
    points: '+3',
    time: '8m ago',
  },
  {
    id: 'ph-3',
    match: 'IND vs AUS · 3rd T20I',
    over: 'Over 15',
    pick: '11+',
    actual: '13 runs',
    status: 'won',
    points: '+10',
    time: '13m ago',
  },
  {
    id: 'ph-4',
    match: 'IND vs AUS · 3rd T20I',
    over: 'Over 14',
    pick: '0-5',
    actual: '12 runs',
    status: 'lost',
    points: '0',
    time: '18m ago',
  },
];

export const INITIAL_CHAT_MESSAGES = [
  {
    id: 'm1',
    user: 'Aarav Sharma',
    avatar: 'AS',
    tag: 'IND',
    color: 'from-blue-500 to-cyan-400',
    text: 'That 6 from Hardik over mid-wicket shifted the whole game! 28 off 18 is totally chaseable.',
    time: '22:18',
    isMe: false,
  },
  {
    id: 'm2',
    user: 'Liam Brooks',
    avatar: 'LB',
    tag: 'AUS',
    color: 'from-yellow-500 to-amber-300',
    text: 'Fair play, great strike by Pandya. One wicket here from Starc or Hazlewood and Australia are right back in it though!',
    time: '22:19',
    isMe: false,
  },
  {
    id: 'm3',
    user: 'Meera Nair',
    avatar: 'MN',
    tag: 'IND-W',
    color: 'from-emerald-500 to-teal-400',
    text: 'Also keeping one eye on India Women — Harmanpreet and Richa are timing it so cleanly in Bengaluru.',
    time: '22:20',
    isMe: false,
  },
  {
    id: 'm4',
    user: 'Kabir Verma',
    avatar: 'KV',
    tag: 'IND',
    color: 'from-amber-500 to-orange-400',
    text: 'Who else locked in 11+ runs for Over 18 in Predictions? Feeling bold!',
    time: '22:21',
    isMe: false,
  },
];

export const AI_SUGGESTED_QUESTIONS = [
  'Who is the top scorer?',
  'What is the current run rate?',
  'How many wickets have fallen?',
  'What is the current partnership?',
];

export const INITIAL_AI_MESSAGES = [
  {
    id: 'ai-welcome',
    role: 'assistant',
    content:
      'Hi! I’m Krikbuzz Assistant. Ask me about the current score, top scorer, run rate, wickets, partnerships, or who holds the edge in this match.',
    time: 'Ready',
  },
];

/**
 * Generates contextual match replies based on current app match state when backend AI is offline.
 */
export function buildDemoAIResponse(question, match, scorecard) {
  const q = question.toLowerCase();
  const battingTeam = match.currentInnings === 2 ? match.teamB : match.teamA;
  const batters = scorecard?.batting || [];
  const topScorer = [...batters].sort((a, b) => b.runs - a.runs)[0];

  if (q.includes('top scorer') || q.includes('highest') || q.includes('most runs')) {
    if (!topScorer) return `No batting scorecard is available for ${match.series} yet.`;
    return `The top scorer for ${battingTeam.name} is **${topScorer.name}** with **${topScorer.runs} runs off ${topScorer.balls} balls** (${topScorer.fours}×4, ${topScorer.sixes}×6, SR ${topScorer.sr}) — currently *${topScorer.status}*.`;
  }

  if (q.includes('run rate') || q.includes('crr') || q.includes('rrr') || q.includes('required')) {
    const rrrNote = battingTeam.rrr
      ? ` The required run rate (RRR) is **${battingTeam.rrr}** to reach the target of **${battingTeam.target}**.`
      : '';
    return `${battingTeam.name} are currently scoring at a **CRR of ${battingTeam.crr}** (${battingTeam.score} in ${battingTeam.overs} overs).${rrrNote}`;
  }

  if (q.includes('wicket')) {
    const fow = (scorecard?.fallOfWickets || [])
      .map((w) => `${w.wicket} (${w.player}, ${w.over} ov)`)
      .join(', ');
    return `**${battingTeam.wickets} wicket${battingTeam.wickets === 1 ? '' : 's'}** have fallen in the current innings (${battingTeam.score} in ${battingTeam.overs} overs).${fow ? `\n\nFall of wickets: ${fow}.` : ''}`;
  }

  if (q.includes('partnership') || q.includes('crease') || q.includes('batting now')) {
    const p = match.partnership;
    if (!p) return `Partnership details are not available for this match state.`;
    return `The current unbeaten partnership is **${p.runs} runs off ${p.balls} balls** between **${p.batters}**.`;
  }

  if (q.includes('win') || q.includes('predict') || q.includes('who will') || q.includes('chance')) {
    const entries = Object.entries(match.winProbability || {});
    if (entries.length === 2) {
      return `Right now, win probability stands at **${entries[0][0]} ${entries[0][1]}%** vs **${entries[1][0]} ${entries[1][1]}%**. ${match.statusText}.`;
    }
  }

  if (q.includes('bowler') || q.includes('bowling')) {
    const b = scorecard?.activeBowler;
    if (b) {
      return `The current bowler is **${b.name}** with figures of **${b.wickets}/${b.runs} in ${b.overs} overs** (Econ: ${b.economy}, Dots: ${b.dots}).`;
    }
  }

  if (q.includes('extra') || q.includes('wide') || q.includes('no ball') || q.includes('no-ball')) {
    const extras = scorecard?.inningsStats?.extras;
    if (extras) return `Extras in this innings: **${extras}**.`;
  }

  if (q.includes('boundar') || q.includes('four') || q.includes('six')) {
    const stats = scorecard?.inningsStats;
    if (stats) return `${battingTeam.name} have hit **${stats.foursTotal} fours** and **${stats.sixesTotal} sixes** in this innings so far.`;
  }

  return `Here’s the latest from **${match.teamA.shortName} vs ${match.teamB.shortName}**:\n\n• Score: **${battingTeam.score}** in **${battingTeam.overs} overs** (CRR ${battingTeam.crr})\n• Top scorer: **${topScorer ? `${topScorer.name} (${topScorer.runs}${topScorer.isOut ? '' : '*'})` : 'N/A'}**\n• Situation: ${match.statusText.replace(/^DEMO LIVE\s*·\s*/i, '')}\n\nTry asking about the **top scorer**, **run rate**, **wickets**, **current bowler**, or **partnership**.`;
}
