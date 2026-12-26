import express from 'express';
import User from '../model/database_schema.js';

const router = express.Router();

router.get('/profile', async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: 'Compte introuvable.' });
  res.json({ nom: user.nom, prenom: user.prenom, email: user.email });
});

export default router;
