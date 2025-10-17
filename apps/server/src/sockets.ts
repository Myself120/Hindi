import type { Server } from 'socket.io';

export function initSockets(io: Server) {
  io.on('connection', socket => {
    socket.emit('connected', { id: socket.id });

    socket.on('ping', () => socket.emit('pong'));

    socket.on('disconnect', () => {
      // presence cleanup hooks will go here
    });
  });
}
