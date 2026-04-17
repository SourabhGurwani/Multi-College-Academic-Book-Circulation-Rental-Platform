const express = require('express');
const router = express.Router();
const { isAuthenticated } = require('../middleware/authMiddleware');
const {
  requestBook, getMyRentals, approveRental, rejectRental, markRented, markReturned,
} = require('../controllers/rentalController');

router.get('/my', isAuthenticated, getMyRentals);
router.post('/request/:bookId', isAuthenticated, requestBook);
router.post('/:rentalId/approve', isAuthenticated, approveRental);
router.post('/:rentalId/reject', isAuthenticated, rejectRental);
router.post('/:rentalId/markRented', isAuthenticated, markRented);
router.post('/:rentalId/markReturned', isAuthenticated, markReturned);

module.exports = router;
