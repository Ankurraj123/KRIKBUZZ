import { ChatMessage } from '../models/ChatMessage.js';
import { Match } from '../models/Match.js';
import { HttpError } from '../middleware/errorHandler.js';
import { moderateChatMessage } from './geminiService.js';
import { wsHub } from './wsHub.js';

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10_000;

// userId -> number[] timestamps of accepted/attempted sends within the window
const userRateBuckets = new Map();

export function resetChatRateLimits() {
  userRateBuckets.clear();
}

function checkRateLimit(userId) {
  const now = Date.now();
  const key = String(userId);
  const existing = (userRateBuckets.get(key) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (existing.length >= RATE_LIMIT_MAX) {
    const retryAfterSec = Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - existing[0])) / 1000));
    userRateBuckets.set(key, existing);
    const err = new HttpError(
      429,
      `Rate limit exceeded: max ${RATE_LIMIT_MAX} messages per 10 seconds. Try again in ${retryAfterSec}s.`
    );
    throw err;
  }
  existing.push(now);
  userRateBuckets.set(key, existing);
}

export function formatChatMessage(doc) {
  return {
    id: String(doc._id),
    matchId: doc.matchId,
    userId: String(doc.userId),
    user: doc.userName,
    userName: doc.userName,
    userRole: doc.userRole,
    avatar: doc.userName.slice(0, 2).toUpperCase(),
    tag: doc.userRole === 'admin' ? 'ADMIN' : 'FAN',
    text: doc.text,
    category: doc.category || 'match',
    imageUrl: doc.imageUrl || '',
    moderationProvider: doc.moderationProvider,
    createdAt: doc.createdAt,
  };
}

export async function postChatMessage({ matchId, user, text, category = 'match', imageUrl = '' }) {
  const trimmed = String(text || '').trim();
  if (!trimmed) {
    throw new HttpError(400, 'Chat message text is required.');
  }
  if (trimmed.length > 500) {
    throw new HttpError(400, 'Chat message must be 500 characters or fewer.');
  }

  const allowedCategories = new Set(['match', 'meme', 'poll', 'story']);
  const safeCategory = allowedCategories.has(category) ? category : 'match';
  const safeImageUrl =
    typeof imageUrl === 'string' && imageUrl.length <= 400000 ? imageUrl.trim() : '';

  const matchExists = await Match.exists({ matchId });
  if (!matchExists) {
    throw new HttpError(404, `Match "${matchId}" not found.`);
  }

  // Enforce 5 messages per 10 seconds per user
  checkRateLimit(user._id);

  // Moderate BEFORE persisting or broadcasting
  const moderation = await moderateChatMessage(trimmed);
  if (!moderation.allowed) {
    throw new HttpError(422, moderation.reason || 'Message rejected by moderation.');
  }

  const doc = await ChatMessage.create({
    matchId,
    userId: user._id,
    userName: user.name,
    userRole: user.role,
    text: trimmed,
    category: safeCategory,
    imageUrl: safeImageUrl,
    moderationProvider: moderation.provider,
  });

  const wireMessage = formatChatMessage(doc);

  // Broadcast ONLY after moderation passes and persistence succeeds
  wsHub.broadcastChat(matchId, wireMessage);

  return wireMessage;
}

export async function getChatHistory(matchId, limit = 50) {
  const safeLimit = Math.min(200, Math.max(1, Number(limit) || 50));
  const rows = await ChatMessage.find({ matchId }).sort({ createdAt: -1 }).limit(safeLimit).lean();
  return rows.reverse().map(formatChatMessage);
}
