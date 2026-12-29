import mongoose from 'mongoose';

const distributedLockSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    ownerId: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: true }
);

export const DistributedLock =
  mongoose.models.DistributedLock || mongoose.model('DistributedLock', distributedLockSchema);
