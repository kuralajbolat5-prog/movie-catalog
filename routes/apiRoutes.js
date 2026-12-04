const express = require('express');
const { exportMoviesXml } = require('../controllers/xmlController');

const router = express.Router();

router.get('/movies.xml', exportMoviesXml);
router.use('/auth', require('./authRoutes'));
router.use('/tmdb', require('./tmdbRoutes'));
router.use('/users', require('./userRoutes'));
router.use('/movies', require('./movieRoutes'));
router.use('/genres', require('./genreRoutes'));
router.use('/actors', require('./actorRoutes'));
router.use('/directors', require('./directorRoutes'));
router.use('/reviews', require('./reviewRoutes'));

module.exports = router;
