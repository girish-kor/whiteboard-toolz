const mongoose = require('mongoose');

// Store operation log (append-only), NOT a mutable element array.
// This enables undo/redo, audit trail, and conflict resolution without OT overhead
// for the common case. Full CRDT (Yjs) can replace this for complex conflict resolution.
const operationSchema = new mongoose.Schema({
  id:       { type: String, required: true },  // client-generated uuid v4
  type:     { type: String, enum: ['add','update','delete'], required: true },
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  payload:  { type: mongoose.Schema.Types.Mixed, required: true },
  seq:      { type: Number, required: true },  // monotonic sequence per board
}, { _id: false, timestamps: true });

const boardSchema = new mongoose.Schema({
  roomId:   { type: String, required: true, unique: true, index: true },
  name:     { type: String, default: 'Untitled Board' },
  owner:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  ops:      [operationSchema],  // operation log — never mutate, only append
  seq:      { type: Number, default: 0 },  // current sequence counter
  isPublic: { type: Boolean, default: false },
}, { timestamps: true });

// Prevent returning full ops list by default — clients sync incrementally
boardSchema.set('toJSON', {
  transform: (_, ret) => { delete ret.ops; return ret; }
});

module.exports = mongoose.model('Board', boardSchema);
