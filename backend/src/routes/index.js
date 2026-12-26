import { Router } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { signup, login, me } from '../controllers/authController.js';
import { listMatches, getMatch, getBalls } from '../controllers/matchController.js';
import {
  createPrediction,
  listMyPredictions,
  getLeaderboard,
} from '../controllers/predictionController.js';
import { sendChat, listChat } from '../controllers/chatController.js';
import { askMatch } from '../controllers/aiController.js';
import {
  simulateBall,
  getSimulatorStatus,
  controlSimulator,
} from '../controllers/adminController.js';

const router = Router();

// Official Health Check
router.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Auth
router.post('/auth/signup', signup);
router.post('/auth/login', login);
router.get('/auth/me', authenticate, me);

// Matches & Balls Replay
router.get('/matches', listMatches);
router.get('/matches/:id', getMatch);
router.get('/matches/:id/balls', getBalls);

// Predictions & Leaderboard
router.post('/matches/:id/predictions', authenticate, createPrediction);
router.get('/matches/:id/predictions', authenticate, listMyPredictions);
router.get('/matches/:id/leaderboard', getLeaderboard);

// Moderated & Rate-Limited Fan Chat
router.get('/matches/:id/chat', listChat);
router.post('/matches/:id/chat', authenticate, sendChat);

// Grounded Gemini AI Ask the Match
router.post('/matches/:id/ask', askMatch);

// Admin-only Simulator Endpoint
router.post('/matches/:id/simulate', authenticate, requireAdmin, simulateBall);
router.get('/admin/simulator', authenticate, requireAdmin, getSimulatorStatus);
router.post('/admin/simulator', authenticate, requireAdmin, controlSimulator);

export default router;
