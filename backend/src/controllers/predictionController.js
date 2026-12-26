import {
  submitPrediction,
  getMatchLeaderboard,
  getUserPredictions,
} from '../services/predictionService.js';

export async function createPrediction(req, res, next) {
  try {
    const { innings, over, bucket } = req.body || {};
    const prediction = await submitPrediction({
      user: req.user,
      matchId: req.params.id,
      innings,
      over,
      bucket,
    });
    return res.status(201).json({ prediction });
  } catch (err) {
    next(err);
  }
}

export async function listMyPredictions(req, res, next) {
  try {
    const predictions = await getUserPredictions(req.user._id, req.params.id);
    return res.status(200).json({ predictions });
  } catch (err) {
    next(err);
  }
}

export async function getLeaderboard(req, res, next) {
  try {
    const leaderboard = await getMatchLeaderboard(req.params.id);
    return res.status(200).json({ leaderboard });
  } catch (err) {
    next(err);
  }
}
