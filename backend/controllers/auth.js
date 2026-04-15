const crypto  = require('crypto');
const User    = require('../models/User');
const { issueAccessToken, issueRefreshToken, rotateRefreshToken, revokeAllUserTokens } = require('../services/token');
const { sendVerification, sendPasswordReset } = require('../services/mail');

const COOKIE_OPTS = {
  httpOnly: true,            // JS cannot read — mitigates XSS token theft
  secure:   process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge:   7 * 24 * 60 * 60 * 1000,
};

exports.register = async (req, res) => {
  const { email, password, name } = req.validated;
  const exists = await User.findOne({ email });
  // Identical response whether email exists or not — prevents user enumeration
  if (exists) return res.status(201).json({ message: 'If new, a verification email was sent.' });

  const verifyToken = crypto.randomBytes(32).toString('hex');
  const user = new User({ email, passwordHash: password, name, verifyToken });
  await user.save();
  await sendVerification(email, verifyToken).catch(() => {}); // log but don't crash
  res.status(201).json({ message: 'If new, a verification email was sent.' });
};

exports.verify = async (req, res) => {
  const { token } = req.query;
  const user = await User.findOne({ verifyToken: token }).select('+verifyToken');
  if (!user) return res.status(400).json({ error: 'Invalid token' });
  user.isVerified   = true;
  user.verifyToken  = undefined;
  await user.save();
  res.json({ message: 'Email verified' });
};

exports.login = async (req, res) => {
  const { email, password } = req.validated;
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  if (user.isLocked()) return res.status(429).json({ error: 'Account temporarily locked' });
  if (!user.isVerified) return res.status(403).json({ error: 'Email not verified' });

  const ok = await user.comparePassword(password);
  if (!ok) {
    await user.incrementLoginAttempts();
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  user.loginAttempts = 0;
  user.lockUntil     = undefined;
  await user.save();

  const accessToken  = issueAccessToken(user._id.toString());
  const refreshToken = await issueRefreshToken(user._id);

  // Refresh token in httpOnly cookie; access token in response body
  res.cookie('refreshToken', refreshToken, COOKIE_OPTS);
  res.json({ accessToken, user: { id: user._id, email: user.email, name: user.name } });
};

exports.refresh = async (req, res) => {
  const oldToken = req.cookies?.refreshToken;
  if (!oldToken) return res.status(401).json({ error: 'No refresh token' });

  const result = await rotateRefreshToken(oldToken);
  if (!result) {
    res.clearCookie('refreshToken');
    return res.status(401).json({ error: 'Invalid or expired refresh token' });
  }

  res.cookie('refreshToken', result.refreshToken, COOKIE_OPTS);
  res.json({ accessToken: result.accessToken });
};

exports.logout = async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (token) await revokeAllUserTokens(req.user.sub).catch(() => {});
  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out' });
};

exports.forgotPassword = async (req, res) => {
  const { email } = req.validated;
  const user = await User.findOne({ email });
  // Always same response — no enumeration
  if (user) {
    user.resetToken   = crypto.randomBytes(32).toString('hex');
    user.resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();
    await sendPasswordReset(email, user.resetToken).catch(() => {});
  }
  res.json({ message: 'If that email exists, a reset link was sent.' });
};

exports.resetPassword = async (req, res) => {
  const { token, password } = req.validated;
  const user = await User.findOne({ resetToken: token, resetExpires: { $gt: new Date() } })
    .select('+resetToken +resetExpires +passwordHash');
  if (!user) return res.status(400).json({ error: 'Invalid or expired token' });

  user.passwordHash = password; // pre-save hook re-hashes
  user.resetToken   = undefined;
  user.resetExpires = undefined;
  await user.save();
  await revokeAllUserTokens(user._id); // invalidate all sessions on password change
  res.json({ message: 'Password reset successful' });
};
