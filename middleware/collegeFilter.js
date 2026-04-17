// Middleware: Attach current user's college to res.locals for use in all views/queries
const attachCollegeFilter = (req, res, next) => {
  if (req.session && req.session.user) {
    res.locals.currentUser = req.session.user;
    res.locals.userCollege = req.session.user.college;
  } else {
    res.locals.currentUser = null;
    res.locals.userCollege = null;
  }
  next();
};

module.exports = attachCollegeFilter;
