const nodemailer = require('nodemailer');

// Use SendGrid / Postmark / SES in production — not raw Gmail SMTP
// Gmail rate-limits and blocks accounts flagged for bulk sending
const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST,
  port:   Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth:   { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

const send = (to, subject, html) =>
  transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, html });

const sendVerification = (to, token) =>
  send(to, 'Verify your Whiteboard account',
    `<p>Click to verify: <a href="${process.env.ALLOWED_ORIGIN}/verify?token=${token}">Verify</a></p>`
  );

const sendPasswordReset = (to, token) =>
  send(to, 'Reset your password',
    `<p>Click to reset (expires in 1 hour): <a href="${process.env.ALLOWED_ORIGIN}/reset?token=${token}">Reset</a></p>`
  );

module.exports = { sendVerification, sendPasswordReset };
