import { env } from '../src/config/env.js';
import { connectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { ensureDemoMatchExists } from '../src/services/matchService.js';

const app = createApp();
let matchEnsured = false;

/**
 * Vercel Serverless Function entrypoint for the Krikbuzz REST API (/api/*).
 * Note: Serverless functions do NOT support persistent WebSocket upgrades (/ws)
 * or continuous 3s background intervals. For the always-live simulator and
 * native /ws broadcast, deploy backend/ to a persistent Node.js host
 * (Render, Railway, Fly.io, or VPS) running `npm start`.
 */
export default async function handler(req, res) {
  try {
    if (env.mongoUri && req.url !== '/api/health') {
      await connectDB(env.mongoUri);
      if (!matchEnsured) {
        await ensureDemoMatchExists(env.simulatorMatchId || 'demo');
        matchEnsured = true;
      }
    }
    return app(req, res);
  } catch (err) {
    console.error('[Vercel API Handler Error]', err);
    return res.status(500).json({ error: 'Database connection failed.' });
  }
}
