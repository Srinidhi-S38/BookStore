import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import Rating from './Rating';

const BookCard = ({ book }) => {
  const { user } = useAuth();
  const { addItemToCart } = useCart();
  const { addItemToWishlist, removeItemFromWishlist, isInWishlist } = useWishlist();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);

  const hasDiscount = book.discountPrice > 0;
  const activePrice = hasDiscount ? book.discountPrice : book.price;
  const discountPercent = hasDiscount
    ? Math.round(((book.price - book.discountPrice) / book.price) * 100)
    : 0;

  const handleCartClick = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setAdding(true);
    try {
      await addItemToCart(book._id, 1);
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding to cart');
    } finally {
      setAdding(false);
    }
  };

  const handleWishlistClick = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      if (isInWishlist(book._id)) {
        await removeItemFromWishlist(book._id);
      } else {
        await addItemToWishlist(book._id);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating wishlist');
    }
  };

  // Convert coverImage URL if it's a relative path on the server
  const coverUrl = book.coverImage.startsWith('http')
    ? book.coverImage
    : `http://localhost:5000${book.coverImage}`;

  return (
    <div className="group relative bg-white dark:bg-darkCard rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 border border-slate-100 dark:border-darkBorder overflow-hidden flex flex-col h-full hover:-translate-y-1">
      {/* Badges and Wishlist Button */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
        {hasDiscount && (
          <span className="bg-rose-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full shadow-sm">
            {discountPercent}% OFF
          </span>
        )}
        {book.stockQuantity === 0 && (
          <span className="bg-slate-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full shadow-sm">
            Out of Stock
          </span>
        )}
      </div>

      <button
        onClick={handleWishlistClick}
        className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-md shadow-sm border border-slate-100 dark:border-slate-700 text-slate-400 hover:text-rose-500 transition-colors"
      >
        <Heart
          className={`w-4.5 h-4.5 transition-all ${
            isInWishlist(book._id) ? 'fill-rose-500 text-rose-500 scale-110' : ''
          }`}
        />
      </button>

      {/* Book Image */}
      <Link to={`/books/${book._id}`} className="block relative pt-[125%] overflow-hidden bg-slate-50 dark:bg-slate-800">
        <img
          src={coverUrl}
          alt={book.title}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400';
          }}
        />
      </Link>

      {/* Book Details */}
      <div className="p-4 flex flex-col flex-grow">
        {/* Category */}
        <span className="text-xs text-indigo-500 dark:text-indigo-400 font-semibold uppercase tracking-wider mb-1">
          {book.category?.name || 'Book'}
        </span>

        {/* Title */}
        <Link to={`/books/${book._id}`} className="block">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 line-clamp-1 group-hover:text-primary-500 transition-colors">
            {book.title}
          </h3>
        </Link>

        {/* Author */}
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
          by {book.author}
        </p>

        {/* Ratings */}
        <div className="mt-2">
          <Rating value={book.rating} text={`(${book.numReviews})`} />
        </div>

        {/* Price & Action */}
        <div className="mt-auto pt-4 flex items-center justify-between">
          <div className="flex flex-col">
            {hasDiscount ? (
              <div className="flex items-center space-x-1.5">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  ${book.discountPrice.toFixed(2)}
                </span>
                <span className="text-xs text-slate-400 line-through">
                  ${book.price.toFixed(2)}
                </span>
              </div>
            ) : (
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                ${book.price.toFixed(2)}
              </span>
            )}
          </div>

          <button
            onClick={handleCartClick}
            disabled={book.stockQuantity === 0 || adding}
            className={`p-2 rounded-xl text-white shadow-sm transition-all flex items-center justify-center ${
              book.stockQuantity === 0
                ? 'bg-slate-300 dark:bg-slate-700 cursor-not-allowed'
                : 'bg-primary-600 hover:bg-primary-700 active:scale-95'
            }`}
          >
            <ShoppingCart className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookCard;
