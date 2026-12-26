import http from 'http';
import { env, assertProductionEnv } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';
import { wsHub } from './services/wsHub.js';
import { ensureDemoMatchExists } from './services/matchService.js';
import { simulator } from './services/simulator.js';

async function bootstrap() {
  assertProductionEnv();

  await connectDB(env.mongoUri);
  console.log('[DB] Connected to MongoDB');

  await ensureDemoMatchExists(env.simulatorMatchId);
  console.log(`[Match] Ensured always-live match "${env.simulatorMatchId}" exists`);

  const app = createApp();
  const server = http.createServer(app);

  // Attach native WebSocket server at /ws?matchId=<id>&since=<seq>
  wsHub.attach(server);
  if (env.redisUrl) {
    await wsHub.initRedisPubSub(env.redisUrl);
    console.log('[WS] Redis pub/sub scaling enabled');
  }
  console.log('[WS] Native WebSocket server mounted at /ws');

  server.listen(env.port, async () => {
    console.log(`[HTTP] Krikbuzz Live API listening on http://localhost:${env.port}`);
    if (env.simulatorEnabled) {
      const status = await simulator.start(env.simulatorMatchId, env.simulatorIntervalMs);
      console.log(
        `[Simulator] Started always-live match "${status.matchId}" (${status.intervalMs}ms interval)`
      );
    }
  });

  const shutdown = async (signal) => {
    console.log(`[Server] ${signal} received, shutting down gracefully...`);
    simulator.stop();
    wsHub.close();
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('[Fatal Startup Error]', err);
  process.exit(1);
});
