import { io } from 'socket.io-client';

let socket = null;

// Lazy singleton — only connect after auth, pass token for WS auth
export const getSocket = (token) => {
  if (socket?.connected) return socket;
  socket = io(import.meta.env.VITE_WS_URL, {
    auth:             { token },
    reconnection:     true,
    reconnectionDelay:1000,
    reconnectionAttempts: 10,
  });
  return socket;
};

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
};
