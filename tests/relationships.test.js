process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/movie_catalog_relationships_test';

const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const mongoose = require('mongoose');
const User = require('../models/User');
const UserProfile = require('../models/UserProfile');

before(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await mongoose.connection.dropDatabase();
  await Promise.all([User.init(), UserProfile.init()]);
});

after(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

test('UserProfile persists a one-to-one User relationship', async () => {
  const user = await User.create({
    name: 'Profile Test User',
    email: 'profile@example.test',
    passwordHash: 'test-hash'
  });

  const profile = await UserProfile.create({
    user: user.id,
    biography: 'A test profile'
  });
  const populatedProfile = await UserProfile.findById(profile.id).populate('user');

  assert.equal(populatedProfile.user.id, user.id);
  await assert.rejects(
    UserProfile.create({ user: user.id }),
    (error) => error.code === 11000
  );
});
