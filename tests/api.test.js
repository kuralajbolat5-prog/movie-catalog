process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/movie_catalog_test';
process.env.JWT_SECRET = 'movie-catalog-api-test-secret-at-least-32-characters';
process.env.NODE_ENV = 'development';
process.env.ENABLE_TEST_ENDPOINTS = 'true';

const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const request = require('supertest');
const Actor = require('../models/Actor');
const Director = require('../models/Director');
const Genre = require('../models/Genre');
const Movie = require('../models/Movie');
const Review = require('../models/Review');
const User = require('../models/User');
const { app } = require('../server');

let actor;
let director;
let genre;
let user;
let admin;
let movie;
let userToken;
let adminToken;

before(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await mongoose.connection.dropDatabase();
  await Promise.all([Actor, Director, Genre, Movie, Review, User].map((model) => model.init()));

  [genre, actor, director, user, admin] = await Promise.all([
    Genre.create({ name: 'Drama' }),
    Actor.create({ name: 'Example Actor' }),
    Director.create({ name: 'Example Director' }),
    User.create({
      name: 'Test Viewer',
      email: 'viewer@example.test',
      passwordHash: 'test-hash'
    }),
    User.create({
      name: 'Test Admin',
      email: 'admin@example.test',
      passwordHash: 'test-hash',
      role: 'admin'
    })
  ]);
  userToken = jwt.sign({}, process.env.JWT_SECRET, { subject: user.id });
  adminToken = jwt.sign({}, process.env.JWT_SECRET, { subject: admin.id });
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('movie endpoints support listing, filtering, details, update, and delete', async () => {
  await request(app).get('/health').expect(200);
  await request(app).get('/health/db').expect(200);

  const docsPage = await request(app).get('/api-docs/').expect(200);
  assert.match(docsPage.text, /Swagger UI/);

  const openapi = await request(app).get('/api-docs/openapi.json').expect(200);
  assert.equal(openapi.body.openapi, '3.0.3');
  assert.ok(openapi.body.paths['/api/auth/login'].post);
  assert.ok(openapi.body.paths['/api/movies/{id}'].delete.security);
  for (const pathItem of Object.values(openapi.body.paths)) {
    for (const [method, operation] of Object.entries(pathItem)) {
      if (['get', 'post', 'put', 'patch', 'delete'].includes(method)) {
        assert.ok(operation.responses['500']);
        if (method === 'post' || method === 'put') {
          assert.ok(operation.requestBody);
        }
      }
    }
  }

  const listBeforeCreate = await request(app).get('/api/movies').expect(200);
  assert.deepEqual(listBeforeCreate.body, []);

  const created = await request(app)
    .post('/api/movies')
    .send({
      title: 'Test Movie',
      description: 'A movie for the API test',
      releaseYear: 2020,
      genre: [genre.id],
      actors: [actor.id],
      director: director.id,
      duration: 100,
      poster: 'https://example.test/poster.jpg',
      rating: 7.5
    })
    .set('Authorization', `Bearer ${adminToken}`)
    .expect(201);

  movie = created.body;
  assert.equal(movie.title, 'Test Movie');

  const details = await request(app).get(`/api/movies/${movie._id}`).expect(200);
  assert.equal(details.body.genre[0].name, 'Drama');
  assert.equal(details.body.actors[0].name, 'Example Actor');
  assert.equal(details.body.director.name, 'Example Director');

  const byGenre = await request(app).get(`/api/movies/genre/${genre.id}`).expect(200);
  assert.equal(byGenre.body.length, 1);
  assert.equal(byGenre.body[0]._id, movie._id);

  const updated = await request(app)
    .put(`/api/movies/${movie._id}`)
    .send({ title: 'Updated Test Movie' })
    .set('Authorization', `Bearer ${adminToken}`)
    .expect(200);
  assert.equal(updated.body.title, 'Updated Test Movie');

  await request(app)
    .delete(`/api/movies/${movie._id}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .expect(204);
  const missingMovie = await request(app).get(`/api/movies/${movie._id}`).expect(404);
  assert.equal(missingMovie.body.error.code, 'MOVIE_NOT_FOUND');
});

test('catalog endpoints list reference data and create reviews', async () => {
  await request(app).get('/api/genres').expect(200).then((response) => {
    assert.equal(response.body[0].name, 'Drama');
  });
  await request(app).get('/api/actors').expect(200).then((response) => {
    assert.equal(response.body[0].name, 'Example Actor');
  });
  await request(app).get('/api/directors').expect(200).then((response) => {
    assert.equal(response.body[0].name, 'Example Director');
  });

  const createdGenre = await request(app)
    .post('/api/genres')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ name: 'Thriller' })
    .expect(201);
  const updatedGenre = await request(app)
    .put(`/api/genres/${createdGenre.body._id}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ name: 'Mystery' })
    .expect(200);
  assert.equal(updatedGenre.body.name, 'Mystery');
  await request(app)
    .delete(`/api/genres/${createdGenre.body._id}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .expect(204);

  await request(app)
    .post('/api/actors')
    .set('Authorization', `Bearer ${userToken}`)
    .send({ name: 'Forbidden Actor' })
    .expect(403);

  const createdActor = await request(app)
    .post('/api/actors')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ name: 'Managed Actor' })
    .expect(201);
  await request(app)
    .put(`/api/actors/${createdActor.body._id}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ name: 'Updated Actor' })
    .expect(200);
  await request(app)
    .delete(`/api/actors/${createdActor.body._id}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .expect(204);

  const createdDirector = await request(app)
    .post('/api/directors')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ name: 'Managed Director' })
    .expect(201);
  await request(app)
    .put(`/api/directors/${createdDirector.body._id}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ name: 'Updated Director' })
    .expect(200);
  await request(app)
    .delete(`/api/directors/${createdDirector.body._id}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .expect(204);

  const reviewMovie = await Movie.create({
    title: 'Review <Test> & Movie',
    description: 'A movie for the review test',
    releaseYear: 2021,
    genre: [genre.id],
    actors: [actor.id],
    director: director.id,
    duration: 95
  });

  const catalogPage = await request(app).get('/').expect(200);
  assert.match(catalogPage.text, /<html lang="ru">/);
  assert.match(catalogPage.text, /Популярные фильмы/);
  assert.match(catalogPage.text, /Review &lt;Test&gt; &amp; Movie/);

  for (const page of ['/login', '/register', '/profile', '/admin', '/admin/movies']) {
    const response = await request(app).get(page).expect(200);
    assert.match(response.text, /<html lang="ru">/);
  }
  const loginPage = await request(app).get('/login').expect(200);
  assert.match(loginPage.text, /Вход в систему/);
  const registerPage = await request(app).get('/register').expect(200);
  assert.match(registerPage.text, /Подтвердите пароль/);
  const profilePage = await request(app).get('/profile').expect(200);
  assert.match(profilePage.text, /ЛИЧНЫЙ КАБИНЕТ/);
  await request(app).get('/css/styles.css').expect(200);
  await request(app).get('/js/app.js').expect(200);

  const detailsPage = await request(app).get(`/movies/${reviewMovie.id}`).expect(200);
  assert.match(detailsPage.text, /<html lang="ru">/);
  assert.match(detailsPage.text, /A movie for the review test/);
  assert.match(detailsPage.text, /Отзывы/);
  const notFoundPage = await request(app).get('/not-a-page').set('Accept', 'text/html').expect(404);
  assert.match(notFoundPage.text, /<html lang="ru">/);
  assert.match(notFoundPage.text, /Страница не найдена/);

  const xmlResponse = await request(app)
    .get('/api/movies.xml')
    .expect('Content-Type', /application\/xml/)
    .expect(200);
  assert.match(xmlResponse.text, /Review &lt;Test&gt; &amp; Movie/);

  const createdReview = await request(app)
    .post('/api/reviews')
    .send({
      movie: reviewMovie.id,
      user: admin.id,
      rating: 8,
      comment: 'A good film'
    })
    .set('Authorization', `Bearer ${userToken}`)
    .expect(201);

  assert.equal(createdReview.body.movie.title, 'Review <Test> & Movie');
  assert.equal(createdReview.body.user.email, 'viewer@example.test');
  assert.equal(createdReview.body.user._id, user.id);

  const duplicateReview = await request(app)
    .post('/api/reviews')
    .send({
      movie: reviewMovie.id,
      user: admin.id,
      rating: 7,
      comment: 'A second review'
    })
    .set('Authorization', `Bearer ${userToken}`)
    .expect(409);
  assert.equal(duplicateReview.body.error.code, 'DUPLICATE_RESOURCE');

  const reviews = await request(app).get('/api/reviews').expect(200);
  assert.equal(reviews.body.length, 1);
  assert.equal(reviews.body[0].rating, 8);
});

test('API errors use consistent status codes and response shapes', async () => {
  const unauthenticatedCreate = await request(app)
    .post('/api/movies')
    .send({})
    .expect(401);
  assert.equal(unauthenticatedCreate.body.error.code, 'AUTHENTICATION_REQUIRED');

  const forbiddenCreate = await request(app)
    .post('/api/movies')
    .set('Authorization', `Bearer ${userToken}`)
    .send({})
    .expect(403);
  assert.equal(forbiddenCreate.body.error.code, 'FORBIDDEN');

  const invalidMovie = await request(app)
    .post('/api/movies')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ title: ' ' })
    .expect(422);
  assert.equal(invalidMovie.body.error.code, 'VALIDATION_ERROR');
  assert.ok(invalidMovie.body.error.details.length > 0);

  const invalidId = await request(app).get('/api/movies/not-an-object-id').expect(400);
  assert.equal(invalidId.body.error.code, 'INVALID_ID');

  const missingRoute = await request(app).get('/api/not-a-route').expect(404);
  assert.equal(missingRoute.body.error.code, 'NOT_FOUND');

  const internalError = await request(app)
    .get('/api/__test/500')
    .set('Authorization', `Bearer ${adminToken}`)
    .expect(500);
  assert.equal(internalError.body.error.code, 'INTERNAL_ERROR');

  const malformedJson = await request(app)
    .post('/api/movies')
    .set('Content-Type', 'application/json')
    .send('{"title":')
    .expect(400);
  assert.equal(malformedJson.body.error.code, 'MALFORMED_JSON');
});
