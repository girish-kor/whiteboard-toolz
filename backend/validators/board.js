const { z } = require('zod');

const createBoard = z.object({
  name:     z.string().min(1).max(120).optional(),
  isPublic: z.boolean().optional(),
});

// Operation payload sent over WebSocket — validated before DB write
const operation = z.object({
  id:      z.string().uuid(),
  type:    z.enum(['add', 'update', 'delete']),
  payload: z.record(z.unknown()),
});

module.exports = { createBoard, operation };
