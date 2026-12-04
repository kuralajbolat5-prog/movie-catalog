const assert = require('node:assert/strict');
const test = require('node:test');
const mongoose = require('mongoose');

const Actor = require('../models/Actor');
const Director = require('../models/Director');
const Genre = require('../models/Genre');
const Movie = require('../models/Movie');
const Review = require('../models/Review');
const User = require('../models/User');
const UserProfile = require('../models/UserProfile');

async function getValidationErrors(document) {
  try {
    await document.validate();
    return {};
  } catch (error) {
    assert.ok(error instanceof mongoose.Error.ValidationError);
    return error.errors;
  }
}

test('Movie requires a title and validates year, rating, and relationships', async () => {
  const movie = new Movie({
    title: ' ',
    description: 'A sample movie',
    releaseYear: 1800,
    genre: [new mongoose.Types.ObjectId()],
    actors: [new mongoose.Types.ObjectId()],
    director: new mongoose.Types.ObjectId(),
    duration: 100,
    rating: 11
  });

  const errors = await getValidationErrors(movie);

  assert.ok(errors.title);
  assert.ok(errors.releaseYear);
  assert.ok(errors.rating);
});

test('Genre, Actor, and Director require non-empty names', async () => {
  const documents = [new Genre({ name: ' ' }), new Actor({ name: ' ' }), new Director({ name: ' ' })];

  for (const document of documents) {
    const errors = await getValidationErrors(document);
    assert.ok(errors.name);
  }
});

test('Review rating must be between 1 and 10', async () => {
  const review = new Review({
    movie: new mongoose.Types.ObjectId(),
    user: new mongoose.Types.ObjectId(),
    rating: 0,
    comment: 'Not recommended'
  });

  const errors = await getValidationErrors(review);

  assert.ok(errors.rating);
});

test('User normalizes email, defaults to user, and does not define a plaintext password', async () => {
  const user = new User({
    name: ' Test User ',
    email: 'TEST@EXAMPLE.COM',
    passwordHash: 'hashed-password'
  });

  await user.validate();

  assert.equal(user.name, 'Test User');
  assert.equal(user.email, 'test@example.com');
  assert.equal(user.role, 'user');
  assert.equal(user.password, undefined);
});

test('UserProfile enforces one profile per user', () => {
  const userIndex = UserProfile.schema.indexes().find(([fields]) => fields.user === 1);

  assert.ok(userIndex);
  assert.equal(userIndex[1].unique, true);
});
