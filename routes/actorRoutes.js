const express = require('express');
const { actorCrud, listActors } = require('../controllers/catalogController');
const { authenticate } = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.get('/', listActors);
router.post('/', authenticate, authorize('admin'), actorCrud.create);
router.put('/:id', authenticate, authorize('admin'), actorCrud.update);
router.delete('/:id', authenticate, authorize('admin'), actorCrud.delete);

module.exports = router;
