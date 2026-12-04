const { fetchTmdbMovie } = require('../services/tmdbService');

async function getTmdbMovie(req, res) {
  const movie = await fetchTmdbMovie(req.params.tmdbId);
  return res.status(200).json({ source: 'TMDB', movie });
}

module.exports = { getTmdbMovie };
