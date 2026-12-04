const express = require('express');
const { createReview, listReviews } = require('../controllers/reviewController');
const { authenticate } = require('../middleware/authenticate');

const router = express.Router();

router.get('/', listReviews);
router.post('/', authenticate, createReview);

module.exports = router;
