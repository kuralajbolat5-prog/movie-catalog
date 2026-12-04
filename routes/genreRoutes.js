const express = require('express');
const { genreCrud, listGenres } = require('../controllers/catalogController');
const { authenticate } = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.get('/', listGenres);
router.post('/', authenticate, authorize('admin'), genreCrud.create);
router.put('/:id', authenticate, authorize('admin'), genreCrud.update);
router.delete('/:id', authenticate, authorize('admin'), genreCrud.delete);

module.exports = router;
