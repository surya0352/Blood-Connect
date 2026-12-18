import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

let ioInstance = null;

export function initSocket(httpServer, clientUrl) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: clientUrl || '*',
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
      credentials: true,
    },
  });

  const secret = process.env.JWT_SECRET || 'bloodconnect-dev-secret-change-in-production';

  ioInstance.on('connection', (socket) => {
    const token = socket.handshake.auth?.token;
    if (token) {
      try {
        const decoded = jwt.verify(token, secret);
        socket.join(`user:${decoded.sub}`);
        if (decoded.role === 'admin') {
          socket.join('role:admin');
        }
      } catch {
        // Allow unauthenticated sockets to receive public updates only if needed
      }
    }

    socket.on('join:user', (userId) => {
      if (userId) socket.join(`user:${userId}`);
    });
  });

  return ioInstance;
}

export function getIO() {
  return ioInstance;
}

export function emitToUser(userId, event, payload) {
  if (ioInstance && userId) {
    ioInstance.to(`user:${userId}`).emit(event, payload);
  }
}

export function emitToAdmins(event, payload) {
  if (ioInstance) {
    ioInstance.to('role:admin').emit(event, payload);
  }
}
