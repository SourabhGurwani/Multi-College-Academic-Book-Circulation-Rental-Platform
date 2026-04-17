const User = require('../models/User');
const colleges = require('../data/colleges.json');

// GET /auth/signup
exports.getSignup = (req, res) => {
  res.render('auth/signup', {
    title: 'Sign Up — EduRent',
    colleges,
    error: null,
    formData: {},
  });
};

// POST /auth/signup
exports.postSignup = async (req, res) => {
  const { name, email, phone, college, course, semester, password, confirmPassword } = req.body;

  try {
    // Validation
    if (!name || !email || !phone || !college || !course || !semester || !password) {
      return res.render('auth/signup', {
        title: 'Sign Up — EduRent',
        colleges,
        error: 'All fields are required.',
        formData: req.body,
      });
    }

    if (password !== confirmPassword) {
      return res.render('auth/signup', {
        title: 'Sign Up — EduRent',
        colleges,
        error: 'Passwords do not match.',
        formData: req.body,
      });
    }

    if (password.length < 6) {
      return res.render('auth/signup', {
        title: 'Sign Up — EduRent',
        colleges,
        error: 'Password must be at least 6 characters.',
        formData: req.body,
      });
    }

    // Check existing user
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.render('auth/signup', {
        title: 'Sign Up — EduRent',
        colleges,
        error: 'An account with this email already exists.',
        formData: req.body,
      });
    }

    // Create user
    const user = await User.create({ name, email, phone, college, course, semester, password });

    // Auto-login after signup
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      college: user.college,
      course: user.course,
      semester: user.semester,
    };

    res.redirect('/dashboard');
  } catch (err) {
    console.error('Signup error:', err);
    res.render('auth/signup', {
      title: 'Sign Up — EduRent',
      colleges,
      error: 'Something went wrong. Please try again.',
      formData: req.body,
    });
  }
};

// GET /auth/login
exports.getLogin = (req, res) => {
  res.render('auth/login', {
    title: 'Login — EduRent',
    error: null,
    formData: {},
  });
};

// POST /auth/login
exports.postLogin = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.render('auth/login', {
        title: 'Login — EduRent',
        error: 'Email and password are required.',
        formData: req.body,
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.render('auth/login', {
        title: 'Login — EduRent',
        error: 'Invalid email or password.',
        formData: req.body,
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.render('auth/login', {
        title: 'Login — EduRent',
        error: 'Invalid email or password.',
        formData: req.body,
      });
    }

    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      college: user.college,
      course: user.course,
      semester: user.semester,
    };

    const returnTo = req.session.returnTo || '/dashboard';
    delete req.session.returnTo;
    res.redirect(returnTo);
  } catch (err) {
    console.error('Login error:', err);
    res.render('auth/login', {
      title: 'Login — EduRent',
      error: 'Something went wrong. Please try again.',
      formData: req.body,
    });
  }
};

// POST /auth/logout
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) console.error('Logout error:', err);
    res.redirect('/auth/login');
  });
};
