process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/movie_catalog_seed_test';

const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const mongoose = require('mongoose');
const Actor = require('../models/Actor');
const Director = require('../models/Director');
const Genre = require('../models/Genre');
const Movie = require('../models/Movie');
const { seedMovieCatalog } = require('../scripts/seedMovies');

before(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

after(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

test('running the demo seed twice does not duplicate movies or reference data', async () => {
  await seedMovieCatalog();
  const firstCounts = await Promise.all([
    Movie.countDocuments(),
    Genre.countDocuments(),
    Actor.countDocuments(),
    Director.countDocuments()
  ]);
  assert.equal(firstCounts[0], 15);

  await seedMovieCatalog();
  const secondCounts = await Promise.all([
    Movie.countDocuments(),
    Genre.countDocuments(),
    Actor.countDocuments(),
    Director.countDocuments()
  ]);

  assert.deepEqual(secondCounts, firstCounts);
});
