const Wishlist = require('../models/Wishlist');
const Book = require('../models/Book');

// Helper to get or create wishlist
const getOrCreateWishlistObj = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, books: [] });
  }
  return wishlist;
};

// @desc    Get user wishlist
// @route   GET /api/wishlist
// @access  Private
const getWishlist = async (req, res) => {
  try {
    const wishlist = await getOrCreateWishlistObj(req.user._id);
    await wishlist.populate('books', 'title author price discountPrice stockQuantity coverImage rating');
    res.json(wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add book to wishlist
// @route   POST /api/wishlist/:bookId
// @access  Private
const addToWishlist = async (req, res) => {
  try {
    const bookId = req.params.bookId;
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const wishlist = await getOrCreateWishlistObj(req.user._id);

    if (wishlist.books.includes(bookId)) {
      return res.status(400).json({ message: 'Book already in wishlist' });
    }

    wishlist.books.push(bookId);
    await wishlist.save();
    await wishlist.populate('books', 'title author price discountPrice stockQuantity coverImage rating');
    res.json(wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Remove book from wishlist
// @route   DELETE /api/wishlist/:bookId
// @access  Private
const removeFromWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      return res.status(404).json({ message: 'Wishlist not found' });
    }

    wishlist.books = wishlist.books.filter(id => id.toString() !== req.params.bookId);
    await wishlist.save();
    await wishlist.populate('books', 'title author price discountPrice stockQuantity coverImage rating');
    res.json(wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};
