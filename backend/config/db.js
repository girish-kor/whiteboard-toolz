const mongoose = require('mongoose');

const connect = async () => {
  // Fail fast — no silent swallow
  await mongoose.connect(process.env.MONGO_URI, {
    maxPoolSize: 10,       // cap connection pool
    serverSelectionTimeoutMS: 5000,
  });
  console.log('[db] MongoDB connected');
};

module.exports = { connect };
