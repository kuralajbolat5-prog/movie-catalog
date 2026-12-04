const mongoose = require('mongoose');

async function connectDatabase() {
  const { MONGODB_URI } = process.env;

  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not set. Add it to the .env file.');
  }

  await mongoose.connect(MONGODB_URI);
  console.log(`MongoDB connected to "${mongoose.connection.name}"`);
}

module.exports = connectDatabase;
