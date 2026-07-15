const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a book title'],
      trim: true,
    },
    author: {
      type: String,
      required: [true, 'Please add an author name'],
      trim: true,
    },
    isbn: {
      type: String,
      required: [true, 'Please add an ISBN'],
      unique: true,
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Please select a category'],
    },
    publisher: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    language: {
      type: String,
      default: 'English',
    },
    pages: {
      type: Number,
    },
    publicationDate: {
      type: Date,
    },
    price: {
      type: Number,
      required: [true, 'Please add a price'],
      min: [0, 'Price must be positive'],
    },
    discountPrice: {
      type: Number,
      default: 0,
      validate: {
        validator: function (val) {
          return val === 0 || val < this.price;
        },
        message: 'Discount price must be less than original price',
      },
    },
    stockQuantity: {
      type: Number,
      required: [true, 'Please add stock quantity'],
      min: [0, 'Stock quantity cannot be negative'],
      default: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: [0, 'Rating must be at least 0'],
      max: [5, 'Rating cannot be more than 5'],
    },
    numReviews: {
      type: Number,
      default: 0,
    },
    coverImage: {
      type: String,
      default: '/uploads/default-book.png',
    },
    availabilityStatus: {
      type: String,
      enum: ['In Stock', 'Out of Stock', 'Pre-Order'],
      default: 'In Stock',
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save middleware to set availability status based on stock quantity
bookSchema.pre('save', function (next) {
  if (this.stockQuantity === 0) {
    this.availabilityStatus = 'Out of Stock';
  } else if (this.availabilityStatus === 'Out of Stock' && this.stockQuantity > 0) {
    this.availabilityStatus = 'In Stock';
  }
  next();
});

module.exports = mongoose.model('Book', bookSchema);
