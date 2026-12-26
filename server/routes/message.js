import express from 'express';
import Message from '../model/Message.js';
import { cleanRoom } from '../chat.js';

const router = express.Router();

// Les cent derniers messages d'un salon, du plus ancien au plus récent.
router.get('/:room', async (req, res) => {
  const room = cleanRoom(req.params.room);
  if (!room) return res.status(400).json({ message: 'Salon invalide.' });
  const messages = await Message.find({ room }).sort({ _id: -1 }).limit(100);
  res.json(messages.reverse());
});

export default router;
