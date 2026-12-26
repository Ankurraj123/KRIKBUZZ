import { env } from '../config/env.js';
import { ensureDemoMatchExists, deliverBall } from './matchService.js';

/**
 * Always-live singleton ball simulator for matchId="demo".
 * - Completely independent of HTTP requests.
 * - Guarded against duplicate starts.
 * - Guarantees no overlapping ticks via `inFlight` flag.
 */
class MatchSimulator {
  constructor() {
    this.timer = null;
    this.inFlight = false;
    this.running = false;
    this.matchId = env.simulatorMatchId || 'demo';
    this.intervalMs = env.simulatorIntervalMs || 3000;
    this.ballsDelivered = 0;
  }

  async start(matchId = env.simulatorMatchId || 'demo', intervalMs = env.simulatorIntervalMs || 3000) {
    if (this.running || this.timer) {
      return this.getStatus();
    }

    this.matchId = matchId;
    this.intervalMs = Math.max(500, Number(intervalMs) || 3000);
    await ensureDemoMatchExists(this.matchId);

    this.running = true;
    this.timer = setInterval(() => {
      this.tick();
    }, this.intervalMs);
    this.timer.unref?.();

    return this.getStatus();
  }

  async tick() {
    if (!this.running || this.inFlight) return;
    this.inFlight = true;
    try {
      await deliverBall(this.matchId, null);
      this.ballsDelivered += 1;
    } catch (err) {
      if (process.env.NODE_ENV !== 'test') {
        console.error('[Simulator Tick Error]', err.message);
      }
    } finally {
      this.inFlight = false;
    }
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.running = false;
    return this.getStatus();
  }

  getStatus() {
    return {
      running: this.running,
      matchId: this.matchId,
      intervalMs: this.intervalMs,
      ballsDelivered: this.ballsDelivered,
    };
  }
}

export const simulator = new MatchSimulator();
