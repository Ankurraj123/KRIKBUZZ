import mongoose from 'mongoose';

const ballSchema = new mongoose.Schema(
  {
    matchId: { type: String, required: true, index: true },
    seq: { type: Number, required: true },
    cycle: { type: Number, default: 1, index: true },
    innings: { type: Number, enum: [1, 2], required: true },
    over: { type: Number, required: true }, // 1-indexed over number (e.g., 1..20)
    ballInOver: { type: Number, required: true }, // legal delivery index within over (1..6), or current count for extras
    overNotation: { type: String, required: true }, // e.g., "0.1", "0.2", "1.0"
    legalBall: { type: Boolean, required: true },

    batter: { type: String, required: true },
    nonStriker: { type: String, required: true },
    bowler: { type: String, required: true },
    battingTeam: { type: String, required: true },
    bowlingTeam: { type: String, required: true },

    batterRuns: { type: Number, default: 0 },
    extraType: { type: String, enum: ['none', 'wide', 'no-ball', 'bye', 'leg-bye'], default: 'none' },
    extraRuns: { type: Number, default: 0 },
    runs: { type: Number, required: true }, // total runs added to team score on this delivery
    label: { type: String, required: true }, // "0", "1", "2", "4", "6", "W", "Wd", "Nb"
    outcomeType: {
      type: String,
      enum: ['dot', 'normal', 'four', 'six', 'wicket', 'wide', 'no-ball'],
      required: true,
    },

    wicket: { type: Boolean, default: false },
    wicketKind: { type: String, default: null },
    dismissedBatter: { type: String, default: null },

    teamRunsAfter: { type: Number, required: true },
    teamWicketsAfter: { type: Number, required: true },
    teamOversAfter: { type: String, required: true },
    crrAfter: { type: String, required: true },
    rrrAfter: { type: String, default: null },
    target: { type: Number, default: null },
    overCompleted: { type: Boolean, default: false },
    inningsCompleted: { type: Boolean, default: false },
    matchCompleted: { type: Boolean, default: false },

    // Populated asynchronously by Gemini without delaying ball delivery
    commentary: { type: String, default: null },
    commentarySource: { type: String, enum: ['pending', 'gemini', 'fallback'], default: 'pending' },

    eventTimestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Strictly enforce unique, ordered sequence per match
ballSchema.index({ matchId: 1, seq: 1 }, { unique: true });
ballSchema.index({ matchId: 1, cycle: 1, innings: 1, over: 1 });

export const Ball = mongoose.models.Ball || mongoose.model('Ball', ballSchema);
