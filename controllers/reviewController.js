const Review = require('../models/Review');
const Book = require('../models/Book');

// Helper to update book rating
const updateBookRating = async (bookId) => {
  const reviews = await Review.find({ book: bookId });
  const numReviews = reviews.length;
  let rating = 0;

  if (numReviews > 0) {
    const sum = reviews.reduce((acc, item) => item.rating + acc, 0);
    rating = Number((sum / numReviews).toFixed(1)); // round to 1 decimal place
  }

  await Book.findByIdAndUpdate(bookId, {
    rating,
    numReviews,
  });
};

// @desc    Get reviews for a book
// @route   GET /api/reviews/book/:bookId
// @access  Public
const getBookReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ book: req.params.bookId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add review
// @route   POST /api/reviews/:bookId
// @access  Private
const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const bookId = req.params.bookId;

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if user already reviewed
    const alreadyReviewed = await Review.findOne({
      book: bookId,
      user: req.user._id,
    });

    if (alreadyReviewed) {
      return res.status(400).json({ message: 'You have already reviewed this book' });
    }

    const review = await Review.create({
      user: req.user._id,
      book: bookId,
      rating: Number(rating),
      comment,
    });

    await updateBookRating(bookId);

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private
const updateReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check owner
    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this review' });
    }

    review.rating = Number(rating) || review.rating;
    review.comment = comment || review.comment;

    await review.save();
    await updateBookRating(review.book);

    res.json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check owner or admin
    if (
      review.user.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized to delete this review' });
    }

    const bookId = review.book;
    await review.deleteOne();
    await updateBookRating(bookId);

    res.json({ message: 'Review removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBookReviews,
  addReview,
  updateReview,
  deleteReview,
};
