import { postChatMessage, getChatHistory } from '../services/chatService.js';

export async function sendChat(req, res, next) {
  try {
    const message = await postChatMessage({
      matchId: req.params.id,
      user: req.user,
      text: req.body?.text,
      category: req.body?.category,
      imageUrl: req.body?.imageUrl,
    });
    return res.status(201).json({ message });
  } catch (err) {
    next(err);
  }
}

export async function listChat(req, res, next) {
  try {
    const messages = await getChatHistory(req.params.id, req.query.limit);
    return res.status(200).json({ messages });
  } catch (err) {
    next(err);
  }
}
