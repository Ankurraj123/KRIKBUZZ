import mongoose from 'mongoose';

const predictionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    userName: { type: String, required: true },
    matchId: { type: String, required: true, index: true },
    cycle: { type: Number, default: 1 },
    innings: { type: Number, enum: [1, 2], required: true },
    over: { type: Number, required: true, min: 1 },
    bucket: { type: String, enum: ['0-5', '6-10', '11+'], required: true },
    status: { type: String, enum: ['open', 'locked', 'scored'], default: 'open', index: true },
    actualRuns: { type: Number, default: null },
    actualBucket: { type: String, enum: ['0-5', '6-10', '11+', null], default: null },
    points: { type: Number, default: 0 },
    lockedAt: { type: Date, default: null },
    scoredAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Database-level constraint preventing duplicate predictions for the same user/match/cycle/innings/over
predictionSchema.index(
  { userId: 1, matchId: 1, cycle: 1, innings: 1, over: 1 },
  { unique: true }
);
predictionSchema.index({ matchId: 1, cycle: 1, innings: 1, over: 1, status: 1 });

export const Prediction =
  mongoose.models.Prediction || mongoose.model('Prediction', predictionSchema);
