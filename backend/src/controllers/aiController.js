import { buildVerifiedMatchFacts } from '../services/matchStats.js';
import { generateGroundedMatchAnswer } from '../services/geminiService.js';
import { HttpError } from '../middleware/errorHandler.js';

export async function askMatch(req, res, next) {
  try {
    const question = String(req.body?.question || '').trim();
    if (!question) {
      throw new HttpError(400, 'Question is required.');
    }
    if (question.length > 500) {
      throw new HttpError(400, 'Question must be 500 characters or fewer.');
    }

    const facts = await buildVerifiedMatchFacts(req.params.id);
    if (!facts) {
      throw new HttpError(404, `Match "${req.params.id}" not found.`);
    }

    const result = await generateGroundedMatchAnswer(question, facts);
    return res.status(200).json({
      answer: result.answer,
      source: result.source,
      groundedOnSeq: facts.totalBallsRecorded,
    });
  } catch (err) {
    next(err);
  }
}
