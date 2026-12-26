import { deliverBall } from '../services/matchService.js';
import { simulator } from '../services/simulator.js';

export async function simulateBall(req, res, next) {
  try {
    const matchId = req.params.id;
    const outcome = req.body && Object.keys(req.body).length > 0 ? req.body : null;
    const result = await deliverBall(matchId, outcome);
    return res.status(201).json({
      seq: result.ball.seq,
      ball: result.ball,
      match: result.match,
      matchLooped: result.matchLooped,
    });
  } catch (err) {
    next(err);
  }
}

export async function getSimulatorStatus(_req, res) {
  return res.status(200).json({ simulator: simulator.getStatus() });
}

export async function controlSimulator(req, res, next) {
  try {
    const { action, matchId, intervalMs } = req.body || {};
    if (action === 'stop' || action === 'pause') {
      return res.status(200).json({ simulator: simulator.stop() });
    }
    if (action === 'start') {
      const status = await simulator.start(matchId || 'demo', intervalMs || 3000);
      return res.status(200).json({ simulator: status });
    }
    return res.status(400).json({ error: 'Invalid action. Use "start" or "stop".' });
  } catch (err) {
    next(err);
  }
}
