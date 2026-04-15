const jwt = require('jsonwebtoken');

// Socket.IO middleware — authenticate EVERY connection before joining rooms
const socketAuth = (socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('Authentication required'));
  try {
    socket.user = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    next();
  } catch {
    next(new Error('Invalid token'));
  }
};

module.exports = socketAuth;
