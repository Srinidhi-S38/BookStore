import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, ShoppingCart, ArrowLeft } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import Rating from '../components/Rating';
import Spinner from '../components/Spinner';

const Wishlist = () => {
  const { wishlist, loading, removeItemFromWishlist } = useWishlist();
  const { addItemToCart } = useCart();
  const [movingBookId, setMovingBookId] = useState(null);

  const handleRemove = async (bookId) => {
    try {
      await removeItemFromWishlist(bookId);
    } catch (err) {
      alert('Failed to remove from wishlist');
    }
  };

  const handleMoveToCart = async (bookId) => {
    setMovingBookId(bookId);
    try {
      // Add to cart
      await addItemToCart(bookId, 1);
      // Remove from wishlist
      await removeItemFromWishlist(bookId);
    } catch (err) {
      alert(err.response?.data?.message || 'Error moving book to cart');
    } finally {
      setMovingBookId(null);
    }
  };

  if (loading && !wishlist) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-darkBg">
        <Spinner size="lg" />
      </div>
    );
  }

  const books = wishlist?.books || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 dark:text-white mb-8">My Wishlist</h1>

      {books.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-darkCard border border-slate-100 dark:border-darkBorder rounded-3xl max-w-xl mx-auto p-8 space-y-4 shadow-sm">
          <div className="inline-flex p-4 bg-rose-50 dark:bg-rose-955/20 text-rose-500 rounded-full">
            <Heart className="w-10 h-10" />
          </div>
          <h2 className="text-lg font-bold text-slate-850 dark:text-white">Your Wishlist is Empty</h2>
          <p className="text-xs text-slate-550 dark:text-slate-400 max-w-xs mx-auto">
            You haven't saved any books to your wishlist yet. Take a look at our catalogue to find books you like.
          </p>
          <div className="pt-2">
            <Link
              to="/books"
              className="inline-flex items-center space-x-1.5 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Browse Catalog</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {books.map((book) => {
            const coverUrl = book.coverImage?.startsWith('http')
              ? book.coverImage
              : `http://localhost:5000${book.coverImage}`;

            const hasDiscount = book.discountPrice > 0;

            return (
              <div
                key={book._id}
                className="bg-white dark:bg-darkCard border border-slate-100 dark:border-darkBorder rounded-2xl shadow-sm overflow-hidden flex flex-col h-full hover:shadow-md transition-shadow group relative"
              >
                {/* Book Image */}
                <Link
                  to={`/books/${book._id}`}
                  className="block pt-[110%] relative overflow-hidden bg-slate-50 dark:bg-slate-800"
                >
                  <img
                    src={coverUrl}
                    alt={book.title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-103 transition-transform"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400';
                    }}
                  />
                </Link>

                {/* Details */}
                <div className="p-4 flex flex-col flex-grow">
                  <Link
                    to={`/books/${book._id}`}
                    className="font-bold text-sm text-slate-805 dark:text-white hover:text-primary-500 transition-colors line-clamp-1"
                  >
                    {book.title}
                  </Link>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">by {book.author}</p>
                  
                  <div className="my-2">
                    <Rating value={book.rating} />
                  </div>

                  <div className="flex items-center space-x-2 mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex-grow flex flex-col">
                      {hasDiscount ? (
                        <div className="flex items-baseline space-x-1">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            ${book.discountPrice.toFixed(2)}
                          </span>
                          <span className="text-[10px] text-slate-400 line-through">
                            ${book.price.toFixed(2)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          ${book.price.toFixed(2)}
                        </span>
                      )}
                    </div>

                    <button
                      disabled={book.stockQuantity === 0 || movingBookId === book._id}
                      onClick={() => handleMoveToCart(book._id)}
                      className={`p-2 rounded-xl text-white shadow-sm flex items-center justify-center ${
                        book.stockQuantity === 0
                          ? 'bg-slate-200 text-slate-400 dark:bg-slate-700 cursor-not-allowed'
                          : 'bg-primary-600 hover:bg-primary-700'
                      }`}
                      title={book.stockQuantity === 0 ? 'Out of stock' : 'Move to Cart'}
                    >
                      <ShoppingCart className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleRemove(book._id)}
                      className="p-2 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-400 hover:text-rose-500"
                      title="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
