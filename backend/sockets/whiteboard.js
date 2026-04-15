const rateLimit = require('express-rate-limit'); // note: socket rate limiting below is manual
const { operation: opSchema } = require('../validators/board');
const Board = require('../models/Board');

// In-memory per-socket draw rate limiter (simple token bucket)
const drawCounts = new Map(); // socketId → { count, resetAt }
const DRAW_LIMIT = 60; // max ops per second per socket
const DRAW_WINDOW = 1000;

const isRateLimited = (socketId) => {
  const now = Date.now();
  let entry = drawCounts.get(socketId);
  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + DRAW_WINDOW };
    drawCounts.set(socketId, entry);
  }
  entry.count++;
  return entry.count > DRAW_LIMIT;
};

const register = (io) => {
  io.on('connection', (socket) => {
    console.log(`[ws] connected: ${socket.id} (user: ${socket.user.sub})`);

    // ── join-room ──────────────────────────────────────────────────────────
    socket.on('join-room', async ({ roomId }) => {
      if (!roomId || typeof roomId !== 'string') return;

      const board = await Board.findOne({ roomId, members: socket.user.sub })
        .select('roomId seq').lean();
      if (!board) {
        socket.emit('error', { message: 'Board not found or access denied' });
        return;
      }

      socket.join(roomId);
      socket.emit('joined', { roomId, seq: board.seq });

      // Announce cursor presence
      socket.to(roomId).emit('peer-joined', {
        userId: socket.user.sub,
        socketId: socket.id,
      });
    });

    // ── operation (draw event) ─────────────────────────────────────────────
    // Clients send typed operations (add/update/delete element), NOT raw canvas commands.
    // Each op is validated, persisted to the operation log, then broadcast.
    // seq numbers are assigned server-side to enforce ordering.
    socket.on('op', async ({ roomId, op }) => {
      if (isRateLimited(socket.id)) {
        socket.emit('error', { message: 'Rate limit exceeded' });
        return;
      }

      const parse = opSchema.safeParse(op);
      if (!parse.success) {
        socket.emit('error', { message: 'Invalid operation', details: parse.error.flatten() });
        return;
      }

      const validOp = parse.data;

      // Atomic increment of seq + push op — prevents sequence gaps under concurrency
      const board = await Board.findOneAndUpdate(
        { roomId, members: socket.user.sub },
        {
          $inc:  { seq: 1 },
          $push: {
            ops: {
              ...validOp,
              userId: socket.user.sub,
              seq: null, // resolved below
            }
          }
        },
        { new: true, select: 'seq' }
      );

      if (!board) return;

      const serverOp = { ...validOp, userId: socket.user.sub, seq: board.seq };

      // Broadcast to ALL in room including sender (for seq confirmation)
      io.to(roomId).emit('op', serverOp);
    });

    // ── cursor presence ────────────────────────────────────────────────────
    socket.on('cursor', ({ roomId, x, y }) => {
      if (!roomId || typeof x !== 'number' || typeof y !== 'number') return;
      socket.to(roomId).emit('cursor', { userId: socket.user.sub, socketId: socket.id, x, y });
    });

    // ── undo ───────────────────────────────────────────────────────────────
    // Server-side undo: delete the last op by THIS user, broadcast delete op
    socket.on('undo', async ({ roomId }) => {
      const board = await Board.findOne({ roomId, members: socket.user.sub }).select('ops seq');
      if (!board) return;

      // Find last op by this user
      const idx = [...board.ops].reverse().findIndex((o) => String(o.userId) === socket.user.sub);
      if (idx === -1) return;

      const targetOp = board.ops[board.ops.length - 1 - idx];
      const undoOp = {
        id:      require('crypto').randomUUID(),
        type:    'delete',
        userId:  socket.user.sub,
        payload: { id: targetOp.id },
        seq:     board.seq + 1,
      };

      await Board.findOneAndUpdate(
        { roomId },
        { $inc: { seq: 1 }, $push: { ops: { ...undoOp, seq: board.seq + 1 } } }
      );

      io.to(roomId).emit('op', undoOp);
    });

    // ── disconnect ────────────────────────────────────────────────────────
    socket.on('disconnecting', () => {
      drawCounts.delete(socket.id);
      for (const room of socket.rooms) {
        if (room !== socket.id) {
          socket.to(room).emit('peer-left', { userId: socket.user.sub, socketId: socket.id });
        }
      }
    });
  });
};

module.exports = { register };
