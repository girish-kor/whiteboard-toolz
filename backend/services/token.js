const jwt    = require('jsonwebtoken');
const crypto = require('crypto');
const RefreshToken = require('../models/RefreshToken');

const issueAccessToken = (userId) =>
  jwt.sign({ sub: userId }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
    algorithm: 'HS256',
  });

const issueRefreshToken = async (userId) => {
  // Cryptographically random token — not a JWT so it cannot be decoded
  const token = crypto.randomBytes(64).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  await RefreshToken.create({ token, userId, expiresAt });
  return token;
};

const rotateRefreshToken = async (oldToken) => {
  const record = await RefreshToken.findOne({ token: oldToken });
  if (!record || record.expiresAt < new Date()) {
    if (record) await RefreshToken.deleteOne({ _id: record._id });
    return null;
  }
  // Rotate: delete old, issue new (prevents token reuse attacks)
  await RefreshToken.deleteOne({ _id: record._id });
  const newToken   = await issueRefreshToken(record.userId);
  const accessToken = issueAccessToken(record.userId.toString());
  return { accessToken, refreshToken: newToken, userId: record.userId };
};

const revokeAllUserTokens = (userId) =>
  RefreshToken.deleteMany({ userId });

module.exports = { issueAccessToken, issueRefreshToken, rotateRefreshToken, revokeAllUserTokens };
