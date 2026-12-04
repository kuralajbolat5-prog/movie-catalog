const AppError = require('../utils/AppError');

const TMDB_API_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

function getApiKey() {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    throw new AppError(503, 'TMDB integration is not configured', 'TMDB_UNAVAILABLE');
  }

  return apiKey;
}

async function fetchTmdbMovie(movieId) {
  const id = String(movieId);
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
    throw new AppError(400, 'TMDB movie ID must be a positive integer', 'INVALID_TMDB_ID');
  }

  const url = new URL(`${TMDB_API_BASE_URL}/movie/${id}`);
  url.searchParams.set('api_key', getApiKey());

  let response;
  try {
    response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5000)
    });
  } catch (error) {
    if (error.name === 'AbortError' || error.name === 'TimeoutError' || error instanceof TypeError) {
      throw new AppError(503, 'TMDB is temporarily unavailable', 'TMDB_UNAVAILABLE');
    }

    throw error;
  }

  if (response.status === 404) {
    throw new AppError(404, 'Movie was not found on TMDB', 'TMDB_MOVIE_NOT_FOUND');
  }

  if (!response.ok) {
    throw new AppError(503, 'TMDB is temporarily unavailable', 'TMDB_UNAVAILABLE');
  }

  let movie;
  try {
    movie = await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new AppError(503, 'TMDB returned an invalid response', 'TMDB_INVALID_RESPONSE');
    }

    throw error;
  }

  if (!movie || typeof movie.id !== 'number' || typeof movie.title !== 'string') {
    throw new AppError(503, 'TMDB returned an invalid response', 'TMDB_INVALID_RESPONSE');
  }

  return {
    id: movie.id,
    title: movie.title,
    overview: typeof movie.overview === 'string' ? movie.overview : '',
    releaseDate: movie.release_date || null,
    genres: Array.isArray(movie.genres)
      ? movie.genres.map((genre) => ({ id: genre.id, name: genre.name }))
      : [],
    runtime: Number.isInteger(movie.runtime) ? movie.runtime : null,
    rating: typeof movie.vote_average === 'number' ? movie.vote_average : null,
    posterUrl: movie.poster_path ? `${TMDB_IMAGE_BASE_URL}${movie.poster_path}` : null,
    backdropUrl: movie.backdrop_path ? `${TMDB_IMAGE_BASE_URL}${movie.backdrop_path}` : null
  };
}

module.exports = { fetchTmdbMovie };
