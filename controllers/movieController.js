const Movie = require('../models/Movie');
const AppError = require('../utils/AppError');

async function listMovies(req, res) {
  const movies = await Movie.find()
    .populate('genre')
    .populate('actors')
    .populate('director')
    .sort({ title: 1 });

  res.status(200).json(movies);
}

async function getMovie(req, res) {
  const movie = await Movie.findById(req.params.id)
    .populate('genre')
    .populate('actors')
    .populate('director');

  if (!movie) {
    throw new AppError(404, 'Movie not found', 'MOVIE_NOT_FOUND');
  }

  return res.status(200).json(movie);
}

async function listMoviesByGenre(req, res) {
  const movies = await Movie.find({ genre: req.params.id })
    .populate('genre')
    .populate('actors')
    .populate('director')
    .sort({ title: 1 });

  res.status(200).json(movies);
}

async function createMovie(req, res) {
  const movie = await Movie.create(req.body);

  res.status(201).json(movie);
}

async function updateMovie(req, res) {
  const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  })
    .populate('genre')
    .populate('actors')
    .populate('director');

  if (!movie) {
    throw new AppError(404, 'Movie not found', 'MOVIE_NOT_FOUND');
  }

  return res.status(200).json(movie);
}

async function deleteMovie(req, res) {
  const movie = await Movie.findByIdAndDelete(req.params.id);

  if (!movie) {
    throw new AppError(404, 'Movie not found', 'MOVIE_NOT_FOUND');
  }

  return res.status(204).end();
}

module.exports = {
  createMovie,
  deleteMovie,
  getMovie,
  listMovies,
  listMoviesByGenre,
  updateMovie
};
