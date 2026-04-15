const mongoose = require('mongoose');
const bcrypt   = require('bcrypt');

const BCRYPT_ROUNDS = 12; // min recommended

const userSchema = new mongoose.Schema({
  email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false }, // never sent to client
  name:         { type: String, required: true, trim: true },
  isVerified:   { type: Boolean, default: false },
  verifyToken:  { type: String, select: false },
  resetToken:   { type: String, select: false },
  resetExpires: { type: Date,   select: false },
  loginAttempts:{ type: Number, default: 0 },
  lockUntil:    { type: Date },
}, { timestamps: true });

// Hash before save — never store plaintext
userSchema.pre('save', async function(next) {
  if (!this.isModified('passwordHash')) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, BCRYPT_ROUNDS);
  next();
});

userSchema.methods.comparePassword = function(plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

// Account lockout: 5 failures → 15-min lock
userSchema.methods.incrementLoginAttempts = async function() {
  if (this.lockUntil && this.lockUntil > Date.now()) return; // already locked
  this.loginAttempts += 1;
  if (this.loginAttempts >= 5) {
    this.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
    this.loginAttempts = 0;
  }
  await this.save();
};

userSchema.methods.isLocked = function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
};

module.exports = mongoose.model('User', userSchema);
