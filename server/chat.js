import Message from './model/Message.js';
import { readToken } from './middleware/auth.js';

const DEFAULT_ROOM = 'general';

export const cleanRoom = (value) => {
  const room = typeof value === 'string' ? value.trim() : '';
  return room.length > 0 && room.length <= 50 ? room : null;
};

export function registerChat(io) {
  const created = new Set([DEFAULT_ROOM]);

  const listRooms = async () => {
    const used = await Message.distinct('room');
    return [...new Set([...created, ...used])].sort((a, b) => a.localeCompare(b));
  };

  // Le nom affiché vient du jeton, jamais du message : personne ne peut écrire au nom d'un autre.
  io.use((socket, next) => {
    try {
      socket.data.user = readToken(socket.handshake.auth?.token);
      next();
    } catch {
      next(new Error('Connexion requise.'));
    }
  });

  io.on('connection', async (socket) => {
    const { user } = socket.data;

    socket.on('join room', (value) => {
      const room = cleanRoom(value);
      if (room) socket.join(room);
    });

    socket.on('leave room', (value) => {
      const room = cleanRoom(value);
      if (room) socket.leave(room);
    });

    socket.on('create room', async (value) => {
      const room = cleanRoom(value);
      if (!room) return;
      created.add(room);
      socket.join(room);
      try {
        io.emit('available rooms', await listRooms());
      } catch (err) {
        console.error('Liste des salons indisponible :', err.message);
      }
    });

    socket.on('chat message', async (data) => {
      const room = cleanRoom(data?.room);
      const text = typeof data?.message === 'string' ? data.message.trim().slice(0, 2000) : '';
      if (!room || !text || !socket.rooms.has(room)) return;
      try {
        const saved = await Message.create({ room, message: text, userId: user.id, username: user.username });
        io.to(room).emit('chat message', saved);
      } catch (err) {
        console.error('Message non enregistré :', err.message);
      }
    });

    try {
      socket.emit('available rooms', await listRooms());
    } catch (err) {
      console.error('Liste des salons indisponible :', err.message);
    }
  });
}
