const mongoose = require('mongoose');

const rentalSchema = new mongoose.Schema({
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  requester: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rented', 'Returned', 'Rejected'],
    default: 'Pending',
  },
  requestedAt: {
    type: Date,
    default: Date.now,
  },
  approvedAt: Date,
  rentedAt: Date,
  returnedAt: Date,
}, { timestamps: true });

module.exports = mongoose.model('Rental', rentalSchema);
