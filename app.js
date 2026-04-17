require('dotenv').config();
const express = require('express');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const methodOverride = require('method-override');
const path = require('path');
const connectDB = require('./config/db');
const attachCollegeFilter = require('./middleware/collegeFilter');

// Routes
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const rentalRoutes = require('./routes/rentalRoutes');

const app = express();

// Connect to MongoDB
connectDB();

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Body Parser
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Method Override (for PUT/DELETE via forms)
app.use(methodOverride('_method'));

// Session
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGO_URI,
    ttl: 7 * 24 * 60 * 60, // 7 days
  }),
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  },
}));

// Global middleware: attach college filter to all requests
app.use(attachCollegeFilter);

// Flash-like messages via query params (lightweight)
app.use((req, res, next) => {
  res.locals.success = req.query.success || null;
  res.locals.error = req.query.error || null;
  next();
});

// Routes
app.use('/auth', authRoutes);
app.use('/books', bookRoutes);
app.use('/rentals', rentalRoutes);

// Dashboard
app.get('/dashboard', require('./middleware/authMiddleware').isAuthenticated, async (req, res) => {
  const Book = require('./models/Book');
  const Rental = require('./models/Rental');
  try {
    const userCollege = req.session.user.college;
    const totalBooks = await Book.countDocuments({ college: userCollege, status: 'Available' });
    const myBooks = await Book.countDocuments({ owner: req.session.user._id });
    const myRentals = await Rental.countDocuments({ requester: req.session.user._id, status: { $in: ['Pending', 'Approved', 'Rented'] } });
    const pendingRequests = await Rental.countDocuments({ owner: req.session.user._id, status: 'Pending' });
    const recentBooks = await Book.find({ college: userCollege, status: 'Available' })
      .populate('owner', 'name')
      .sort({ createdAt: -1 })
      .limit(6);

    res.render('dashboard', {
      title: 'Dashboard — EduRent',
      stats: { totalBooks, myBooks, myRentals, pendingRequests },
      recentBooks,
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.render('error', { title: 'Error', message: 'Failed to load dashboard.' });
  }
});

// Home redirect
app.get('/', (req, res) => {
  if (req.session && req.session.user) return res.redirect('/dashboard');
  res.redirect('/auth/login');
});

// 404 handler
app.use((req, res) => {
  res.status(404).render('error', { title: '404 Not Found', message: 'The page you are looking for does not exist.' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).render('error', { title: 'Server Error', message: err.message || 'Something went wrong.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 EduRent running at http://localhost:${PORT}`);
});
