const mongoose = require('mongoose');

const directorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Director name is required'],
      trim: true,
      minlength: [1, 'Director name cannot be empty']
    },
    biography: {
      type: String,
      trim: true,
      default: ''
    },
    birthDate: {
      type: Date,
      validate: {
        validator: (date) => !date || date <= new Date(),
        message: 'Birth date cannot be in the future'
      }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Director', directorSchema);
