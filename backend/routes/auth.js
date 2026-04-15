const router      = require('express').Router();
const rateLimit   = require('express-rate-limit');
const validate    = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const ctrl        = require('../controllers/auth');
const v            = require('../validators/auth');

// Strict rate limiting on auth endpoints — brute force prevention
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false });

router.post('/register',       authLimiter, validate(v.register),     ctrl.register);
router.get ('/verify',                                                 ctrl.verify);
router.post('/login',          authLimiter, validate(v.login),        ctrl.login);
router.post('/refresh',        authLimiter,                           ctrl.refresh);
router.post('/logout',         requireAuth,                           ctrl.logout);
router.post('/forgot-password',authLimiter, validate(v.resetRequest), ctrl.forgotPassword);
router.post('/reset-password', authLimiter, validate(v.resetConfirm), ctrl.resetPassword);

module.exports = router;
