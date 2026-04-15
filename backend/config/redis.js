const Redis = require('ioredis');

// Two clients — Socket.IO adapter requires separate pub/sub clients
const pub = new Redis(process.env.REDIS_URL);
const sub = pub.duplicate();

pub.on('error', (e) => console.error('[redis:pub]', e.message));
sub.on('error', (e) => console.error('[redis:sub]', e.message));

module.exports = { pub, sub };
