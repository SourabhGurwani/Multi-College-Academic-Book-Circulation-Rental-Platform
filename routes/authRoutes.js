const express = require('express');
const router = express.Router();
const { isGuest } = require('../middleware/authMiddleware');
const { getSignup, postSignup, getLogin, postLogin, logout } = require('../controllers/authController');

router.get('/signup', isGuest, getSignup);
router.post('/signup', isGuest, postSignup);
router.get('/login', isGuest, getLogin);
router.post('/login', isGuest, postLogin);
router.post('/logout', logout);

module.exports = router;
