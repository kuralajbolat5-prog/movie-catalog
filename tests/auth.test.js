process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/movie_catalog_auth_test';
process.env.JWT_SECRET = 'movie-catalog-auth-test-secret-at-least-32-characters';

const assert = require('node:assert/strict');
const bcrypt = require('bcrypt');
const { after, before, test } = require('node:test');
const mongoose = require('mongoose');
const request = require('supertest');
const User = require('../models/User');
const { app } = require('../server');

let registeredUser;

before(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await mongoose.connection.dropDatabase();
  await User.init();
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('registration hashes the password and does not allow self-assigned admin role', async () => {
  const response = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'New Member',
      email: 'MEMBER@example.test',
      password: 'secure-password-1',
      role: 'admin'
    })
    .expect(201);

  assert.equal(response.body.user.email, 'member@example.test');
  assert.equal(response.body.user.role, 'user');
  assert.equal(Object.prototype.hasOwnProperty.call(response.body.user, 'passwordHash'), false);

  registeredUser = await User.findById(response.body.user.id).select('+passwordHash');
  assert.notEqual(registeredUser.passwordHash, 'secure-password-1');
  assert.equal(await bcrypt.compare('secure-password-1', registeredUser.passwordHash), true);
});

test('duplicate email is rejected with 409', async () => {
  const response = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Duplicate Member',
      email: 'member@example.test',
      password: 'another-password'
    })
    .expect(409);

  assert.equal(response.body.error.code, 'DUPLICATE_RESOURCE');
});

test('login issues a JWT and rejects an incorrect password', async () => {
  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: 'member@example.test', password: 'secure-password-1' })
    .expect(200);

  assert.equal(login.body.tokenType, 'Bearer');
  assert.equal(login.body.user.role, 'user');
  assert.equal(typeof login.body.token, 'string');

  const profile = await request(app)
    .get('/api/users/me')
    .set('Authorization', `Bearer ${login.body.token}`)
    .expect(200);
  assert.equal(profile.body.user.email, 'member@example.test');
  assert.equal(profile.body.user.role, 'user');
  assert.equal(Object.prototype.hasOwnProperty.call(profile.body.user, 'passwordHash'), false);

  const wrongPassword = await request(app)
    .post('/api/auth/login')
    .send({ email: 'member@example.test', password: 'wrong-password' })
    .expect(401);
  assert.equal(wrongPassword.body.error.code, 'INVALID_CREDENTIALS');
});

test('protected routes reject missing or invalid tokens and users cannot create movies', async () => {
  const missingToken = await request(app).get('/api/users/me').expect(401);
  assert.equal(missingToken.body.error.code, 'AUTHENTICATION_REQUIRED');

  const invalidToken = await request(app)
    .get('/api/users/me')
    .set('Authorization', 'Bearer invalid.token.value')
    .expect(401);
  assert.equal(invalidToken.body.error.code, 'INVALID_TOKEN');

  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: 'member@example.test', password: 'secure-password-1' })
    .expect(200);

  const forbidden = await request(app)
    .post('/api/movies')
    .set('Authorization', `Bearer ${login.body.token}`)
    .send({})
    .expect(403);
  assert.equal(forbidden.body.error.code, 'FORBIDDEN');
});

test('authentication endpoints rate-limit excessive attempts with 429', async () => {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    await request(app)
      .post('/api/auth/login')
      .send({ email: 'missing@example.test', password: 'incorrect-password' })
      .expect(401);
  }

  const limited = await request(app)
    .post('/api/auth/login')
    .send({ email: 'missing@example.test', password: 'incorrect-password' })
    .expect(429);
  assert.equal(limited.body.error.code, 'RATE_LIMITED');
});
