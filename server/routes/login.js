import express from 'express';
import bcrypt from 'bcrypt';
import User from '../model/database_schema.js';
import { createToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/', async (req, res) => {
  const { email, mdp } = req.body ?? {};
  // Un objet comme { "$ne": null } ne doit pas atteindre la requête MongoDB.
  if (typeof email !== 'string' || typeof mdp !== 'string') {
    return res.status(400).json({ message: 'E-mail et mot de passe requis.' });
  }

  const user = await User.findOne({ email: email.trim() });
  if (!user || !(await bcrypt.compare(mdp, user.mdp))) {
    return res.status(401).json({ message: 'Adresse e-mail ou mot de passe incorrect' });
  }
  res.json({
    message: 'Connexion réussie',
    token: createToken(user),
    user: { id: user._id, email: user.email, nom: user.nom, prenom: user.prenom },
  });
});

export default router;
