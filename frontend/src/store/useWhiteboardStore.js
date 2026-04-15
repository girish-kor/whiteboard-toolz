import { create } from 'zustand';

// Elements are keyed by id for O(1) lookup during update/delete ops
export const useWhiteboardStore = create((set, get) => ({
  elements:     {},   // { [id]: element }
  cursors:      {},   // { [socketId]: { userId, x, y } }
  seq:          0,
  tool:         'pen',
  color:        '#1a1a1a',
  strokeWidth:  3,
  history:      [],   // local op ids for undo hint (server is authoritative)

  // Apply a server-confirmed operation to local state
  applyOp: (op) => {
    set((state) => {
      const elements = { ...state.elements };
      if (op.type === 'add' || op.type === 'update') {
        elements[op.id] = op.payload;
      } else if (op.type === 'delete') {
        delete elements[op.payload.id];
      }
      return { elements, seq: Math.max(state.seq, op.seq) };
    });
  },

  setTool:        (tool)        => set({ tool }),
  setColor:       (color)       => set({ color }),
  setStrokeWidth: (strokeWidth) => set({ strokeWidth }),

  updateCursor: (socketId, userId, x, y) =>
    set((state) => ({ cursors: { ...state.cursors, [socketId]: { userId, x, y } } })),

  removeCursor: (socketId) =>
    set((state) => {
      const c = { ...state.cursors };
      delete c[socketId];
      return { cursors: c };
    }),

  addToHistory: (opId) =>
    set((state) => ({ history: [...state.history.slice(-49), opId] })),
}));
