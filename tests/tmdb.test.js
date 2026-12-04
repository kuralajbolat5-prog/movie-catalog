process.env.TMDB_API_KEY = 'test-tmdb-api-key';

const assert = require('node:assert/strict');
const { after, test } = require('node:test');
const request = require('supertest');
const { app } = require('../server');
const { fetchTmdbMovie } = require('../services/tmdbService');

const originalFetch = global.fetch;

after(() => {
  global.fetch = originalFetch;
});

test('TMDB endpoint returns a normalized movie and keeps the key server-side', async () => {
  global.fetch = async (url, options) => {
    assert.equal(url.hostname, 'api.themoviedb.org');
    assert.equal(url.pathname, '/3/movie/603');
    assert.equal(url.searchParams.get('api_key'), 'test-tmdb-api-key');
    assert.equal(options.headers.Accept, 'application/json');

    return {
      ok: true,
      status: 200,
      json: async () => ({
        id: 603,
        title: 'The Example',
        overview: 'A sample overview',
        release_date: '1999-07-22',
        genres: [{ id: 18, name: 'Drama' }],
        runtime: 136,
        vote_average: 8.2,
        poster_path: '/poster.jpg',
        backdrop_path: '/backdrop.jpg'
      })
    };
  };

  const response = await request(app).get('/api/tmdb/movies/603').expect(200);

  assert.equal(response.body.source, 'TMDB');
  assert.equal(response.body.movie.title, 'The Example');
  assert.equal(response.body.movie.posterUrl, 'https://image.tmdb.org/t/p/w500/poster.jpg');
  assert.equal(JSON.stringify(response.body).includes('test-tmdb-api-key'), false);
});

test('TMDB rejects malformed IDs before making a request', async () => {
  global.fetch = async () => {
    throw new Error('fetch should not be called for an invalid ID');
  };

  const response = await request(app).get('/api/tmdb/movies/0').expect(400);

  assert.equal(response.body.error.code, 'INVALID_TMDB_ID');
});

test('TMDB not-found and upstream-unavailable responses are mapped safely', async () => {
  global.fetch = async () => ({ ok: false, status: 404 });

  const notFound = await request(app).get('/api/tmdb/movies/404').expect(404);
  assert.equal(notFound.body.error.code, 'TMDB_MOVIE_NOT_FOUND');

  global.fetch = async () => {
    throw new TypeError('network details');
  };

  const unavailable = await request(app).get('/api/tmdb/movies/603').expect(503);
  assert.equal(unavailable.body.error.code, 'TMDB_UNAVAILABLE');
  assert.equal(unavailable.body.error.message, 'TMDB is temporarily unavailable');
});

test('TMDB returns 503 when its API key is not configured', async () => {
  delete process.env.TMDB_API_KEY;

  const response = await request(app).get('/api/tmdb/movies/603').expect(503);

  assert.equal(response.body.error.code, 'TMDB_UNAVAILABLE');
  process.env.TMDB_API_KEY = 'test-tmdb-api-key';
});
