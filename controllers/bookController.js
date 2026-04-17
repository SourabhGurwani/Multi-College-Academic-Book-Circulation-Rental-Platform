const Book = require('../models/Book');
const Rental = require('../models/Rental');
const path = require('path');

// GET /books — List all books from user's college (with search/filter)
exports.getAllBooks = async (req, res) => {
  try {
    const { course, semester, subject, q } = req.query;
    const userCollege = req.session.user.college;

    // COLLEGE ISOLATION: always filter by user's college
    const filter = { college: userCollege, status: { $in: ['Available', 'Requested'] } };

    if (course) filter.course = { $regex: course, $options: 'i' };
    if (semester) filter.semester = semester;
    if (subject) filter.subject = { $regex: subject, $options: 'i' };
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { subject: { $regex: q, $options: 'i' } },
        { course: { $regex: q, $options: 'i' } },
      ];
    }

    const books = await Book.find(filter)
      .populate('owner', 'name phone')
      .sort({ createdAt: -1 });

    res.render('books/index', {
      title: 'Browse Books — EduRent',
      books,
      filters: { course, semester, subject, q },
      userCollege,
    });
  } catch (err) {
    console.error('Get books error:', err);
    res.render('error', { title: 'Error', message: 'Failed to load books.' });
  }
};

// GET /books/add — Show add book form
exports.getAddBook = (req, res) => {
  res.render('books/add', {
    title: 'Add Book — EduRent',
    error: null,
    formData: {},
  });
};

// POST /books/add — Create new book listing
exports.postAddBook = async (req, res) => {
  try {
    const { title, subject, course, semester, condition, price } = req.body;

    if (!title || !subject || !course || !semester || !condition || price === undefined) {
      return res.render('books/add', {
        title: 'Add Book — EduRent',
        error: 'All fields are required.',
        formData: req.body,
      });
    }

    const imageName = req.file ? req.file.filename : 'default-book.png';

    await Book.create({
      title,
      subject,
      course,
      semester,
      condition,
      price: parseFloat(price),
      image: imageName,
      college: req.session.user.college,  // <-- College isolation enforced
      owner: req.session.user._id,
    });

    res.redirect('/books/my');
  } catch (err) {
    console.error('Add book error:', err);
    res.render('books/add', {
      title: 'Add Book — EduRent',
      error: 'Failed to add book. Please try again.',
      formData: req.body,
    });
  }
};

// GET /books/my — User's own book listings
exports.getMyBooks = async (req, res) => {
  try {
    const books = await Book.find({ owner: req.session.user._id }).sort({ createdAt: -1 });
    res.render('books/myBooks', {
      title: 'My Books — EduRent',
      books,
    });
  } catch (err) {
    console.error('My books error:', err);
    res.render('error', { title: 'Error', message: 'Failed to load your books.' });
  }
};

// GET /books/:id — Book detail page
exports.getBookDetail = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate('owner', 'name phone email');

    if (!book) {
      return res.render('error', { title: 'Not Found', message: 'Book not found.' });
    }

    // COLLEGE ISOLATION: prevent viewing books from other colleges
    if (book.college !== req.session.user.college) {
      return res.render('error', { title: 'Access Denied', message: 'You can only view books from your college.' });
    }

    // Check if current user has already requested this book
    const existingRental = await Rental.findOne({
      book: book._id,
      requester: req.session.user._id,
      status: { $in: ['Pending', 'Approved', 'Rented'] },
    });

    res.render('books/detail', {
      title: `${book.title} — EduRent`,
      book,
      existingRental,
      isOwner: book.owner._id.toString() === req.session.user._id.toString(),
    });
  } catch (err) {
    console.error('Book detail error:', err);
    res.render('error', { title: 'Error', message: 'Failed to load book details.' });
  }
};

// POST /books/:id/delete — Delete own book
exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book || book.owner.toString() !== req.session.user._id.toString()) {
      return res.render('error', { title: 'Access Denied', message: 'Unauthorized action.' });
    }

    if (book.status === 'Rented') {
      return res.redirect('/books/my?error=Cannot+delete+a+rented+book');
    }

    await Book.findByIdAndDelete(req.params.id);
    res.redirect('/books/my?success=Book+deleted+successfully');
  } catch (err) {
    console.error('Delete book error:', err);
    res.redirect('/books/my?error=Failed+to+delete+book');
  }
};
