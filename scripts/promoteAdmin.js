require('dotenv').config();

const mongoose = require('mongoose');
const connectDatabase = require('../config/database');
const User = require('../models/User');

async function promoteAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  if (!email) {
    throw new Error('Set ADMIN_EMAIL to the registered account that should become an admin.');
  }

  await connectDatabase();

  const user = await User.findOne({ email });
  if (!user) {
    throw new Error(`No registered user was found for ${email}.`);
  }

  if (user.role !== 'admin') {
    user.role = 'admin';
    await user.save();
  }

  console.log(`Admin role is active for ${user.email}.`);
  await mongoose.disconnect();
}

promoteAdmin().catch(async (error) => {
  console.error('Admin promotion failed:', error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
