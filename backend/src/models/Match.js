import mongoose from 'mongoose';

const batterStatSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    runs: { type: Number, default: 0 },
    balls: { type: Number, default: 0 },
    fours: { type: Number, default: 0 },
    sixes: { type: Number, default: 0 },
    sr: { type: String, default: '0.0' },
    isOut: { type: Boolean, default: false },
    batting: { type: Boolean, default: false },
    onStrike: { type: Boolean, default: false },
    status: { type: String, default: 'yet to bat' },
    innings: { type: Number, default: 1 },
  },
  { _id: false }
);

const bowlerStatSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    legalBalls: { type: Number, default: 0 },
    overs: { type: String, default: '0.0' },
    maidens: { type: Number, default: 0 },
    runs: { type: Number, default: 0 },
    wickets: { type: Number, default: 0 },
    dots: { type: Number, default: 0 },
    wides: { type: Number, default: 0 },
    noBalls: { type: Number, default: 0 },
    economy: { type: String, default: '0.00' },
    active: { type: Boolean, default: false },
    innings: { type: Number, default: 1 },
  },
  { _id: false }
);

const teamSnapshotSchema = new mongoose.Schema(
  {
    code: { type: String, required: true },
    name: { type: String, required: true },
    shortName: { type: String, required: true },
    flag: { type: String, default: '🏏' },
    color: { type: String, default: '#1d4ed8' },
    accent: { type: String, default: '#60a5fa' },
    runs: { type: Number, default: 0 },
    wickets: { type: Number, default: 0 },
    legalBalls: { type: Number, default: 0 },
    overs: { type: String, default: '0.0' },
    score: { type: String, default: '0/0' },
    crr: { type: String, default: '0.00' },
    rrr: { type: String, default: null },
    target: { type: Number, default: null },
    extras: {
      wides: { type: Number, default: 0 },
      noBalls: { type: Number, default: 0 },
      byes: { type: Number, default: 0 },
      legByes: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },
    battingFirst: { type: Boolean, default: false },
  },
  { _id: false }
);

const matchSchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    series: { type: String, required: true },
    format: { type: String, enum: ['T20I', 'ODI', 'TEST'], default: 'T20I' },
    maxOvers: { type: Number, default: 20 },
    category: { type: String, default: 'india-men' },
    status: {
      type: String,
      enum: ['live', 'upcoming', 'completed'],
      default: 'live',
      index: true,
    },
    statusText: { type: String, default: 'LIVE' },
    venue: { type: String, default: 'Wankhede Stadium, Mumbai' },
    toss: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false },
    alwaysLive: { type: Boolean, default: false },

    // Strictly monotonically increasing sequence across the entire match lifetime (never resets!)
    lastSeq: { type: Number, default: 0 },
    // Increments each time an always-live demo match loops into a brand-new game
    cycle: { type: Number, default: 1 },

    currentInnings: { type: Number, enum: [1, 2], default: 1 },
    currentOver: { type: Number, default: 1 }, // 1-indexed over currently in progress
    ballsInCurrentOver: { type: Number, default: 0 }, // legal balls bowled in currentOver (0..5)
    innings1Summary: {
      runs: { type: Number, default: 0 },
      wickets: { type: Number, default: 0 },
      overs: { type: String, default: '0.0' },
      legalBalls: { type: Number, default: 0 },
      extrasTotal: { type: Number, default: 0 },
    },

    teamA: { type: teamSnapshotSchema, required: true },
    teamB: { type: teamSnapshotSchema, required: true },

    recentBalls: { type: [String], default: [] },
    partnership: {
      runs: { type: Number, default: 0 },
      balls: { type: Number, default: 0 },
      batters: { type: String, default: '' },
    },
    winProbability: { type: mongoose.Schema.Types.Mixed, default: {} },

    strikerIndex: { type: Number, default: 0 },
    nonStrikerIndex: { type: Number, default: 1 },
    nextBatterIndex: { type: Number, default: 2 },
    currentBowlerIndex: { type: Number, default: 0 },

    innings1Batting: { type: [batterStatSchema], default: [] },
    innings1Bowling: { type: [bowlerStatSchema], default: [] },
    innings2Batting: { type: [batterStatSchema], default: [] },
    innings2Bowling: { type: [bowlerStatSchema], default: [] },

    fallOfWickets: {
      type: [
        new mongoose.Schema(
          {
            innings: Number,
            wicket: String,
            player: String,
            over: String,
            cycle: Number,
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    inningsSummaries: {
      type: [
        new mongoose.Schema(
          {
            cycle: Number,
            innings: Number,
            teamName: String,
            score: String,
            overs: String,
            summary: String,
            highlights: { type: [String], default: [] },
            source: String,
            createdAt: Date,
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    lastResult: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Match = mongoose.models.Match || mongoose.model('Match', matchSchema);
