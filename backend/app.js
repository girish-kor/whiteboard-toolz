require('dotenv').config();
const express    = require('express');
const helmet     = require('helmet');
const cors       = require('cors');
const rateLimit  = require('express-rate-limit');
const cookieParser = require('cookie-parser');

const app = express();

// ── Security headers (helmet sets CSP, HSTS, X-Frame-Options etc.) ──────────
app.use(helmet());

// ── CORS — explicit allowlist, never wildcard in production ──────────────────
app.use(cors({
  origin:      process.env.ALLOWED_ORIGIN,
  credentials: true,
  methods:     ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}));

// ── Body parsing with size limit (prevent payload attacks) ───────────────────
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// ── Global rate limit (burst protection) ─────────────────────────────────────
app.use(rateLimit({ windowMs: 60 * 1000, max: 200, standardHeaders: true, legacyHeaders: false }));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',   require('./routes/auth'));
app.use('/api/boards', require('./routes/board'));

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_, res) => res.json({ status: 'ok' }));

// ── Error handler — generic to client, details in logs ───────────────────────
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  console.error('[error]', err);
  res.status(err.status || 500).json({ error: 'Internal server error' });
});

module.exports = app;
