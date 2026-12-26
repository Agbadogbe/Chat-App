import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import loginRoute from './routes/login.js';
import registerRoute from './routes/register.js';
import userRoute from './routes/user.js';
import messagesRoute from './routes/message.js';
import { requireAuth } from './middleware/auth.js';
import { registerChat } from './chat.js';

const DEFAULT_ORIGINS = 'http://localhost:3000,http://localhost:8081';

export function createChatServer() {
  const origin = (process.env.CLIENT_ORIGINS || DEFAULT_ORIGINS).split(',').map((o) => o.trim());
  const app = express();
  const httpServer = createServer(app);
  const io = new SocketIOServer(httpServer, { cors: { origin }, maxHttpBufferSize: 1e5 });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Trop de tentatives. Réessayez dans 15 minutes.' },
  });

  app.use(helmet());
  app.use(cors({ origin }));
  app.use(express.json({ limit: '50kb' }));

  app.get('/', (req, res) => res.send('Chat-App API'));
  app.use('/login', authLimiter, loginRoute);
  app.use('/register', authLimiter, registerRoute);
  app.use('/user', requireAuth, userRoute);
  app.use('/messages', requireAuth, messagesRoute);

  registerChat(io);
  return { httpServer, io };
}
