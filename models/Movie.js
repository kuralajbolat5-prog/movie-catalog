const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Movie title is required'],
      trim: true,
      minlength: [1, 'Movie title cannot be empty']
    },
    description: {
      type: String,
      required: [true, 'Movie description is required'],
      trim: true
    },
    releaseYear: {
      type: Number,
      required: [true, 'Release year is required'],
      min: [1888, 'Release year cannot be earlier than 1888'],
      max: [new Date().getFullYear() + 10, 'Release year is too far in the future'],
      validate: {
        validator: Number.isInteger,
        message: 'Release year must be a whole number'
      }
    },
    genre: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Genre' }],
      validate: {
        validator: (genres) => genres.length > 0,
        message: 'At least one genre is required'
      }
    },
    actors: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Actor' }],
      validate: {
        validator: (actors) => actors.length > 0,
        message: 'At least one actor is required'
      }
    },
    director: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Director',
      required: [true, 'Director is required']
    },
    duration: {
      type: Number,
      required: [true, 'Duration is required'],
      min: [1, 'Duration must be at least one minute'],
      validate: {
        validator: Number.isInteger,
        message: 'Duration must be a whole number of minutes'
      }
    },
    poster: {
      type: String,
      trim: true,
      default: ''
    },
    rating: {
      type: Number,
      min: [0, 'Rating cannot be less than 0'],
      max: [10, 'Rating cannot be greater than 10'],
      default: 0
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Movie', movieSchema);
