const mongoose = require('mongoose');

async function connectDb() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not configured');
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    autoIndex: false,
    serverSelectionTimeoutMS: 10000
  });
}

module.exports = connectDb;
