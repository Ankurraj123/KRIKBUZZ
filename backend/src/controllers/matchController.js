import { getAllMatches, getMatchById, getBallsSince } from '../services/matchService.js';
import { HttpError } from '../middleware/errorHandler.js';

export async function listMatches(_req, res, next) {
  try {
    const matches = await getAllMatches();
    return res.status(200).json({ matches });
  } catch (err) {
    next(err);
  }
}

export async function getMatch(req, res, next) {
  try {
    const match = await getMatchById(req.params.id);
    if (!match) {
      throw new HttpError(404, `Match "${req.params.id}" not found.`);
    }
    return res.status(200).json({ match });
  } catch (err) {
    next(err);
  }
}

export async function getBalls(req, res, next) {
  try {
    const sinceParam = req.query.since ?? 0;
    const balls = await getBallsSince(req.params.id, sinceParam);
    return res.status(200).json({ balls });
  } catch (err) {
    next(err);
  }
}
