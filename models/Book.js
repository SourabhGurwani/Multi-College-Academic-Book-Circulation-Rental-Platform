const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Book title is required'],
    trim: true,
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true,
  },
  course: {
    type: String,
    required: [true, 'Course is required'],
    trim: true,
  },
  semester: {
    type: String,
    required: [true, 'Semester is required'],
    trim: true,
  },
  condition: {
    type: String,
    enum: ['New', 'Like New', 'Good', 'Fair', 'Poor'],
    required: [true, 'Condition is required'],
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: 0,
  },
  image: {
    type: String,
    default: 'default-book.png',
  },
  college: {
    type: String,
    required: [true, 'College is required'],
    trim: true,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['Available', 'Requested', 'Rented', 'Returned'],
    default: 'Available',
  },
}, { timestamps: true });

// Indexes for efficient college-scoped queries
bookSchema.index({ college: 1, status: 1 });
bookSchema.index({ college: 1, course: 1, semester: 1 });

module.exports = mongoose.model('Book', bookSchema);
