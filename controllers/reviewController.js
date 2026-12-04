const Review = require('../models/Review');

async function listReviews(req, res) {
  const reviews = await Review.find()
    .populate('movie', 'title releaseYear')
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

  res.status(200).json(reviews);
}

async function createReview(req, res) {
  const review = await Review.create({ ...req.body, user: req.user.id });
  await review.populate([
    { path: 'movie', select: 'title releaseYear' },
    { path: 'user', select: 'name email' }
  ]);

  res.status(201).json(review);
}

module.exports = { createReview, listReviews };
