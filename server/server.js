import 'dotenv/config';
import mongoose from 'mongoose';
import { createChatServer } from './app.js';

const { MONGODB_URI, JWT_SECRET, PORT = 8080 } = process.env;

if (!MONGODB_URI || !JWT_SECRET || JWT_SECRET.length < 32) {
  console.error('MONGODB_URI et JWT_SECRET (32 caractères minimum) sont requis : voir server/.env.example.');
  process.exit(1);
}

try {
  await mongoose.connect(MONGODB_URI);
} catch (err) {
  console.error('Connexion à MongoDB impossible :', err.message);
  process.exit(1);
}

createChatServer().httpServer.listen(PORT, () => {
  console.log(`Serveur prêt sur http://localhost:${PORT}`);
});
