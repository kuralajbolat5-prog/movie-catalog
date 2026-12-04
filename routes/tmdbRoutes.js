const express = require('express');
const { getTmdbMovie } = require('../controllers/tmdbController');

const router = express.Router();

router.get('/movies/:tmdbId', getTmdbMovie);

module.exports = router;
