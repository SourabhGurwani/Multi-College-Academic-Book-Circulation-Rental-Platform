const Rental = require('../models/Rental');
const Book = require('../models/Book');

// POST /rentals/request/:bookId — Student requests a book
exports.requestBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.bookId);

    if (!book) return res.redirect('/books?error=Book+not+found');
    if (book.owner.toString() === req.session.user._id.toString()) {
      return res.redirect(`/books/${book._id}?error=You+cannot+rent+your+own+book`);
    }
    if (book.college !== req.session.user.college) {
      return res.redirect('/books?error=Access+denied');
    }
    if (book.status !== 'Available') {
      return res.redirect(`/books/${book._id}?error=Book+is+not+available`);
    }

    // Create rental request
    await Rental.create({
      book: book._id,
      owner: book.owner,
      requester: req.session.user._id,
    });

    // Update book status
    await Book.findByIdAndUpdate(book._id, { status: 'Requested' });

    res.redirect('/rentals/my?success=Request+sent+successfully');
  } catch (err) {
    console.error('Request book error:', err);
    res.redirect('/books?error=Failed+to+request+book');
  }
};

// GET /rentals/my — View all rentals (incoming requests + outgoing)
exports.getMyRentals = async (req, res) => {
  try {
    const userId = req.session.user._id;

    // Requests I received as owner
    const incomingRentals = await Rental.find({ owner: userId })
      .populate('book', 'title subject course semester image')
      .populate('requester', 'name email phone course semester')
      .sort({ createdAt: -1 });

    // Requests I sent as a student
    const outgoingRentals = await Rental.find({ requester: userId })
      .populate('book', 'title subject course semester image')
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 });

    res.render('rentals/myRentals', {
      title: 'My Rentals — EduRent',
      incomingRentals,
      outgoingRentals,
    });
  } catch (err) {
    console.error('My rentals error:', err);
    res.render('error', { title: 'Error', message: 'Failed to load rentals.' });
  }
};

// POST /rentals/:rentalId/approve — Owner approves a request
exports.approveRental = async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.rentalId);
    if (!rental || rental.owner.toString() !== req.session.user._id.toString()) {
      return res.redirect('/rentals/my?error=Unauthorized');
    }
    if (rental.status !== 'Pending') {
      return res.redirect('/rentals/my?error=Rental+is+not+in+pending+state');
    }

    await Rental.findByIdAndUpdate(rental._id, {
      status: 'Approved',
      approvedAt: new Date(),
    });

    res.redirect('/rentals/my?success=Request+approved');
  } catch (err) {
    console.error('Approve rental error:', err);
    res.redirect('/rentals/my?error=Failed+to+approve');
  }
};

// POST /rentals/:rentalId/reject — Owner rejects a request
exports.rejectRental = async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.rentalId).populate('book');
    if (!rental || rental.owner.toString() !== req.session.user._id.toString()) {
      return res.redirect('/rentals/my?error=Unauthorized');
    }

    await Rental.findByIdAndUpdate(rental._id, { status: 'Rejected' });

    // Free the book back to Available if no other active requests
    const otherActive = await Rental.findOne({
      book: rental.book._id,
      status: { $in: ['Pending', 'Approved', 'Rented'] },
      _id: { $ne: rental._id },
    });
    if (!otherActive) {
      await Book.findByIdAndUpdate(rental.book._id, { status: 'Available' });
    }

    res.redirect('/rentals/my?success=Request+rejected');
  } catch (err) {
    console.error('Reject rental error:', err);
    res.redirect('/rentals/my?error=Failed+to+reject');
  }
};

// POST /rentals/:rentalId/markRented — Owner marks book as physically handed over
exports.markRented = async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.rentalId);
    if (!rental || rental.owner.toString() !== req.session.user._id.toString()) {
      return res.redirect('/rentals/my?error=Unauthorized');
    }
    if (rental.status !== 'Approved') {
      return res.redirect('/rentals/my?error=Rental+must+be+approved+first');
    }

    await Rental.findByIdAndUpdate(rental._id, {
      status: 'Rented',
      rentedAt: new Date(),
    });

    await Book.findByIdAndUpdate(rental.book, { status: 'Rented' });

    res.redirect('/rentals/my?success=Marked+as+rented');
  } catch (err) {
    console.error('Mark rented error:', err);
    res.redirect('/rentals/my?error=Failed+to+update');
  }
};

// POST /rentals/:rentalId/markReturned — Owner marks book as returned
exports.markReturned = async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.rentalId);
    if (!rental || rental.owner.toString() !== req.session.user._id.toString()) {
      return res.redirect('/rentals/my?error=Unauthorized');
    }
    if (rental.status !== 'Rented') {
      return res.redirect('/rentals/my?error=Book+must+be+rented+first');
    }

    await Rental.findByIdAndUpdate(rental._id, {
      status: 'Returned',
      returnedAt: new Date(),
    });

    // Book is now available again
    await Book.findByIdAndUpdate(rental.book, { status: 'Available' });

    res.redirect('/rentals/my?success=Book+marked+as+returned');
  } catch (err) {
    console.error('Mark returned error:', err);
    res.redirect('/rentals/my?error=Failed+to+update');
  }
};
