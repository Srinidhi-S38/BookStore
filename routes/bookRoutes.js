const express = require('express');
const router = express.Router();
const {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getLowStockBooks,
} = require('../controllers/bookController');
const { protect, admin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/low-stock').get(protect, admin, getLowStockBooks);

router
  .route('/')
  .get(getBooks)
  .post(protect, admin, upload.single('coverImage'), createBook);

router
  .route('/:id')
  .get(getBookById)
  .put(protect, admin, upload.single('coverImage'), updateBook)
  .delete(protect, admin, deleteBook);

module.exports = router;
