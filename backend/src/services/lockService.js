import { DistributedLock } from '../models/DistributedLock.js';

/**
 * Atomically acquires or renews a MongoDB-backed lease for `key`.
 * Works on both standalone MongoDB and replica sets.
 */
export async function acquireOrRenewLease(key, ownerId, leaseMs = 10000) {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + leaseMs);

  try {
    const doc = await DistributedLock.findOneAndUpdate(
      {
        key,
        $or: [{ ownerId }, { expiresAt: { $lte: now } }],
      },
      {
        $set: { ownerId, expiresAt },
        $setOnInsert: { key },
      },
      { upsert: true, new: true, lean: true }
    );
    return Boolean(doc && doc.ownerId === ownerId);
  } catch (err) {
    if (err?.code === 11000) {
      return false;
    }
    throw err;
  }
}

/**
 * Releases a lease only if still owned by `ownerId`.
 */
export async function releaseLease(key, ownerId) {
  await DistributedLock.deleteOne({ key, ownerId });
}

/**
 * Acquires a short-lived distributed mutex with bounded spin-wait.
 * Returns true if acquired, false if timed out.
 */
export async function acquireMutexWithWait(key, ownerId, { leaseMs = 5000, waitMs = 2000, pollMs = 25 } = {}) {
  const deadline = Date.now() + waitMs;
  while (true) {
    const acquired = await acquireOrRenewLease(key, ownerId, leaseMs);
    if (acquired) return true;
    if (Date.now() >= deadline) return false;
    await new Promise((r) => setTimeout(r, pollMs));
  }
}
