import dotenv from 'dotenv';

dotenv.config();

const rawOrigins = process.env.CORS_ORIGIN || 'http://localhost:5173';

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/krikbuzz_live',
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'dev-only-insecure-secret-change-in-production-krikbuzz'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigins: rawOrigins
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  geminiTimeoutMs: Number(process.env.GEMINI_TIMEOUT_MS) || 8000,
  redisUrl: process.env.REDIS_URL || '',
  simulatorEnabled: process.env.SIMULATOR_ENABLED !== 'false',
  simulatorMatchId: process.env.SIMULATOR_MATCH_ID || 'demo',
  simulatorIntervalMs: Math.max(500, Number(process.env.SIMULATOR_INTERVAL_MS) || 3000),
  moderationFailMode: process.env.MODERATION_FAIL_MODE === 'fallback' ? 'fallback' : 'strict',
  adminEmail: process.env.ADMIN_EMAIL || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  adminName: process.env.ADMIN_NAME || 'Krikbuzz Admin',
};

export function assertProductionEnv() {
  if (env.nodeEnv === 'production') {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is required in production.');
    }
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      throw new Error('JWT_SECRET (at least 32 characters) is required in production.');
    }
  }
}
