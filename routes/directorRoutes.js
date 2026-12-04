const express = require('express');
const { directorCrud, listDirectors } = require('../controllers/catalogController');
const { authenticate } = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.get('/', listDirectors);
router.post('/', authenticate, authorize('admin'), directorCrud.create);
router.put('/:id', authenticate, authorize('admin'), directorCrud.update);
router.delete('/:id', authenticate, authorize('admin'), directorCrud.delete);

module.exports = router;
