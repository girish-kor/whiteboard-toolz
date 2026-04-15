const { z } = require('zod');

const register = z.object({
  email:    z.string().email(),
  password: z.string().min(8).max(128),
  name:     z.string().min(1).max(80),
});

const login = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
});

const resetRequest = z.object({ email: z.string().email() });

const resetConfirm = z.object({
  token:    z.string().min(1),
  password: z.string().min(8).max(128),
});

module.exports = { register, login, resetRequest, resetConfirm };
