const Movie = require('../models/Movie');
const AppError = require('../utils/AppError');

async function renderCatalog(req, res) {
  const movies = await Movie.find()
    .populate('genre', 'name')
    .populate('actors', 'name')
    .populate('director', 'name')
    .sort({ title: 1 });

  res.status(200).render('home', {
    pageTitle: 'Главная',
    movies
  });
}

async function renderMovieDetails(req, res) {
  const movie = await Movie.findById(req.params.id)
    .populate('genre', 'name')
    .populate('actors', 'name')
    .populate('director', 'name');

  if (!movie) {
    throw new AppError(404, 'Movie not found', 'MOVIE_NOT_FOUND');
  }

  return res.status(200).render('movie', {
    pageTitle: movie.title,
    movie
  });
}

module.exports = { renderCatalog, renderMovieDetails };
