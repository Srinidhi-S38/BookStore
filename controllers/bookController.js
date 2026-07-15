const Book = require('../models/Book');
const Category = require('../models/Category');

// @desc    Get all books with advanced filtering, sorting & pagination
// @route   GET /api/books
// @access  Public
const getBooks = async (req, res) => {
  try {
    const pageSize = Number(req.query.limit) || 12;
    const page = Number(req.query.page) || 1;

    // Search query
    const keyword = req.query.keyword
      ? {
          $or: [
            { title: { $regex: req.query.keyword, $options: 'i' } },
            { author: { $regex: req.query.keyword, $options: 'i' } },
            { isbn: { $regex: req.query.keyword, $options: 'i' } },
          ],
        }
      : {};

    // Filter by Category
    const categoryFilter = req.query.category ? { category: req.query.category } : {};

    // Filter by Author
    const authorFilter = req.query.author ? { author: { $regex: req.query.author, $options: 'i' } } : {};

    // Filter by Price Range
    let priceFilter = {};
    if (req.query.minPrice || req.query.maxPrice) {
      priceFilter.price = {};
      if (req.query.minPrice) priceFilter.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) priceFilter.price.$lte = Number(req.query.maxPrice);
    }

    // Filter by Rating
    const ratingFilter = req.query.rating ? { rating: { $gte: Number(req.query.rating) } } : {};

    // Merge filters
    const filter = {
      ...keyword,
      ...categoryFilter,
      ...authorFilter,
      ...priceFilter,
      ...ratingFilter,
    };

    // Sorting
    let sortOptions = { createdAt: -1 }; // Default newest
    if (req.query.sortBy) {
      if (req.query.sortBy === 'price_asc') sortOptions = { price: 1 };
      else if (req.query.sortBy === 'price_desc') sortOptions = { price: -1 };
      else if (req.query.sortBy === 'rating') sortOptions = { rating: -1 };
      else if (req.query.sortBy === 'title_asc') sortOptions = { title: 1 };
      else if (req.query.sortBy === 'title_desc') sortOptions = { title: -1 };
    }

    const count = await Book.countDocuments(filter);
    const books = await Book.find(filter)
      .populate('category', 'name')
      .sort(sortOptions)
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    res.json({
      books,
      page,
      pages: Math.ceil(count / pageSize),
      totalBooks: count,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get book details by ID
// @route   GET /api/books/:id
// @access  Public
const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate('category', 'name');

    if (book) {
      res.json(book);
    } else {
      res.status(404).json({ message: 'Book not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a book
// @route   POST /api/books
// @access  Private/Admin
const createBook = async (req, res) => {
  try {
    const {
      title,
      author,
      isbn,
      category,
      publisher,
      description,
      language,
      pages,
      publicationDate,
      price,
      discountPrice,
      stockQuantity,
    } = req.body;

    const bookExists = await Book.findOne({ isbn });
    if (bookExists) {
      return res.status(400).json({ message: 'Book with this ISBN already exists' });
    }

    const coverImage = req.file ? `/uploads/${req.file.filename}` : undefined;

    const book = new Book({
      title,
      author,
      isbn,
      category,
      publisher,
      description,
      language,
      pages,
      publicationDate,
      price,
      discountPrice,
      stockQuantity,
      coverImage,
    });

    const createdBook = await book.save();
    res.status(201).json(createdBook);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a book
// @route   PUT /api/books/:id
// @access  Private/Admin
const updateBook = async (req, res) => {
  try {
    const {
      title,
      author,
      isbn,
      category,
      publisher,
      description,
      language,
      pages,
      publicationDate,
      price,
      discountPrice,
      stockQuantity,
    } = req.body;

    const book = await Book.findById(req.params.id);

    if (book) {
      book.title = title || book.title;
      book.author = author || book.author;
      book.isbn = isbn || book.isbn;
      book.category = category || book.category;
      book.publisher = publisher || book.publisher;
      book.description = description || book.description;
      book.language = language || book.language;
      book.pages = pages || book.pages;
      book.publicationDate = publicationDate || book.publicationDate;
      book.price = price !== undefined ? price : book.price;
      book.discountPrice = discountPrice !== undefined ? discountPrice : book.discountPrice;
      book.stockQuantity = stockQuantity !== undefined ? stockQuantity : book.stockQuantity;

      if (req.file) {
        book.coverImage = `/uploads/${req.file.filename}`;
      }

      const updatedBook = await book.save();
      res.json(updatedBook);
    } else {
      res.status(404).json({ message: 'Book not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a book
// @route   DELETE /api/books/:id
// @access  Private/Admin
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (book) {
      await book.deleteOne();
      res.json({ message: 'Book removed' });
    } else {
      res.status(404).json({ message: 'Book not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get low stock books (Admin Dashboard)
// @route   GET /api/books/low-stock
// @access  Private/Admin
const getLowStockBooks = async (req, res) => {
  try {
    const lowStockBooks = await Book.find({ stockQuantity: { $lte: 5 } }).populate('category', 'name');
    res.json(lowStockBooks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getLowStockBooks,
};
