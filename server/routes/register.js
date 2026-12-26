import express from 'express';
import bcrypt from 'bcrypt';
import User from '../model/database_schema.js';

const router = express.Router();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/', async (req, res) => {
  const { nom, prenom, email, mdp } = req.body ?? {};
  if (![nom, prenom, email, mdp].every((v) => typeof v === 'string' && v.trim())) {
    return res.status(400).json({ message: 'Tous les champs sont requis.' });
  }
  if (!EMAIL.test(email.trim())) {
    return res.status(400).json({ message: 'Adresse e-mail invalide.' });
  }
  // bcrypt ignore ce qui dépasse 72 octets.
  if (mdp.length < 8 || Buffer.byteLength(mdp) > 72) {
    return res.status(400).json({ message: 'Le mot de passe doit contenir de 8 à 72 caractères.' });
  }

  try {
    const user = await User.create({
      nom: nom.trim(), prenom: prenom.trim(), email: email.trim(), mdp: await bcrypt.hash(mdp, 10),
    });
    res.status(201).json({ message: 'Utilisateur inscrit avec succès', user: { id: user._id, email: user.email } });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Cette adresse e-mail est déjà utilisée.' });
    }
    throw err;
  }
});

export default router;
