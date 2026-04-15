const { v4: uuidv4 } = require('uuid');
const Board = require('../models/Board');

exports.create = async (req, res) => {
  const { name, isPublic } = req.validated;
  const board = await Board.create({
    roomId:   uuidv4(),
    name:     name || 'Untitled Board',
    owner:    req.user.sub,
    members:  [req.user.sub],
    isPublic: isPublic ?? false,
  });
  res.status(201).json(board);
};

exports.list = async (req, res) => {
  const boards = await Board.find({ members: req.user.sub })
    .select('-ops')
    .populate('owner', 'name email')
    .lean();
  res.json(boards);
};

exports.getOps = async (req, res) => {
  const { roomId } = req.params;
  const { since } = req.query; // client sends last known seq

  const board = await Board.findOne({ roomId, members: req.user.sub })
    .select('ops seq');
  if (!board) return res.status(404).json({ error: 'Board not found' });

  const sinceSeq = parseInt(since, 10) || 0;
  const ops = board.ops.filter((op) => op.seq > sinceSeq);
  res.json({ ops, seq: board.seq });
};
