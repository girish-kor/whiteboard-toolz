require('dotenv').config();
const http    = require('http');
const { Server } = require('socket.io');
const { createAdapter } = require('@socket.io/redis-adapter');
const { pub, sub }  = require('./config/redis');
const { connect: dbConnect } = require('./config/db');
const app     = require('./app');
const socketAuth    = require('./sockets/auth');
const { register: registerWs } = require('./sockets/whiteboard');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin:      process.env.ALLOWED_ORIGIN,
    credentials: true,
  },
});

// ── Redis adapter: enables horizontal scaling across multiple backend pods ────
// Without this, Socket.IO rooms are per-process — users on different pods
// never see each other's events.
io.adapter(createAdapter(pub, sub));

// ── Authenticate every WebSocket connection ───────────────────────────────────
io.use(socketAuth);

// ── Register event handlers ───────────────────────────────────────────────────
registerWs(io);

(async () => {
  await dbConnect();
  server.listen(PORT, () => console.log(`[server] listening on :${PORT}`));
})();
