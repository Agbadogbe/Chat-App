import jwt from 'jsonwebtoken';

export const createToken = (user) => jwt.sign(
  { sub: String(user._id), username: `${user.prenom} ${user.nom}` },
  process.env.JWT_SECRET,
  { expiresIn: '12h' },
);

export const readToken = (token) => {
  const { sub, username } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  return { id: sub, username };
};

export function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  try {
    if (scheme !== 'Bearer') throw new Error('jeton absent');
    req.user = readToken(token);
  } catch {
    return res.status(401).json({ message: 'Connexion requise.' });
  }
  next();
}
