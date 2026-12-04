const express = require('express');
const {
  createMovie,
  deleteMovie,
  getMovie,
  listMovies,
  listMoviesByGenre,
  updateMovie
} = require('../controllers/movieController');
const { authenticate } = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.get('/', listMovies);
router.get('/genre/:id', listMoviesByGenre);
router.get('/:id', getMovie);
router.post('/', authenticate, authorize('admin'), createMovie);
router.put('/:id', authenticate, authorize('admin'), updateMovie);
router.delete('/:id', authenticate, authorize('admin'), deleteMovie);

module.exports = router;
