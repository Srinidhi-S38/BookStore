const express = require('express');
const router = express.Router();
const {
  getBookReviews,
  addReview,
  updateReview,
  deleteReview,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

router.route('/book/:bookId').get(getBookReviews);
router.route('/:bookId').post(protect, addReview);
router.route('/:id').put(protect, updateReview).delete(protect, deleteReview);

module.exports = router;
