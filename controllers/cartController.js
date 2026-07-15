const Cart = require('../models/Cart');
const Book = require('../models/Book');

// Helper to get or create cart
const getOrCreateCartObj = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res) => {
  try {
    const cart = await getOrCreateCartObj(req.user._id);
    await cart.populate('items.book', 'title author price discountPrice stockQuantity coverImage');
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
const addToCart = async (req, res) => {
  try {
    const { bookId, quantity } = req.body;
    const qty = Number(quantity) || 1;

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.stockQuantity < qty) {
      return res.status(400).json({ message: `Insufficient stock. Only ${book.stockQuantity} items left.` });
    }

    const cart = await getOrCreateCartObj(req.user._id);

    // Determine the correct price to charge (use discount if available)
    const activePrice = book.discountPrice > 0 ? book.discountPrice : book.price;

    // Check if item already exists
    const itemIndex = cart.items.findIndex(item => item.book.toString() === bookId);

    if (itemIndex > -1) {
      // Update quantity
      const newQty = cart.items[itemIndex].quantity + qty;
      if (book.stockQuantity < newQty) {
        return res.status(400).json({ message: `Cannot add more. Combined cart quantity exceeds stock.` });
      }
      cart.items[itemIndex].quantity = newQty;
      cart.items[itemIndex].price = activePrice; // update to latest price
    } else {
      // Add new item
      cart.items.push({
        book: bookId,
        quantity: qty,
        price: activePrice,
      });
    }

    await cart.save();
    await cart.populate('items.book', 'title author price discountPrice stockQuantity coverImage');
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:bookId
// @access  Private
const updateCartItemQuantity = async (req, res) => {
  try {
    const { quantity } = req.body;
    const bookId = req.params.bookId;

    if (Number(quantity) <= 0) {
      return res.status(400).json({ message: 'Quantity must be at least 1' });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.stockQuantity < quantity) {
      return res.status(400).json({ message: `Insufficient stock. Only ${book.stockQuantity} items left.` });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const itemIndex = cart.items.findIndex(item => item.book.toString() === bookId);
    if (itemIndex > -1) {
      cart.items[itemIndex].quantity = Number(quantity);
      cart.items[itemIndex].price = book.discountPrice > 0 ? book.discountPrice : book.price;
      await cart.save();
      await cart.populate('items.book', 'title author price discountPrice stockQuantity coverImage');
      res.json(cart);
    } else {
      res.status(404).json({ message: 'Item not found in cart' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:bookId
// @access  Private
const removeFromCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    cart.items = cart.items.filter(item => item.book.toString() !== req.params.bookId);

    await cart.save();
    await cart.populate('items.book', 'title author price discountPrice stockQuantity coverImage');
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Clear user cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.json({ message: 'Cart cleared successfully', items: [] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItemQuantity,
  removeFromCart,
  clearCart,
};
