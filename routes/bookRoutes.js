const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { isAuthenticated } = require('../middleware/authMiddleware');
const {
  getAllBooks, getAddBook, postAddBook, getMyBooks, getBookDetail, deleteBook,
} = require('../controllers/bookController');

// Multer config for book images
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/uploads/'),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  if (ext && mime) return cb(null, true);
  cb(new Error('Only image files allowed (jpeg, jpg, png, webp)'));
};
const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

router.get('/', isAuthenticated, getAllBooks);
router.get('/my', isAuthenticated, getMyBooks);
router.get('/add', isAuthenticated, getAddBook);
router.post('/add', isAuthenticated, upload.single('image'), postAddBook);
router.get('/:id', isAuthenticated, getBookDetail);
router.post('/:id/delete', isAuthenticated, deleteBook);

module.exports = router;
