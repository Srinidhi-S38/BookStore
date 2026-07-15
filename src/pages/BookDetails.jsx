import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, Plus, Minus, Calendar, BookOpen, Layers, Star, Trash2, Edit2, MessageSquare } from 'lucide-react';
import { getBookById, getBookReviews, addReview, deleteReview, updateReview } from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import Rating from '../components/Rating';
import Spinner from '../components/Spinner';

const BookDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItemToCart } = useCart();
  const { addItemToWishlist, removeItemFromWishlist, isInWishlist } = useWishlist();

  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Cart quantity selector
  const [quantity, setQuantity] = useState(1);
  const [addingCart, setAddingCart] = useState(false);

  // Review Form States
  const [ratingVal, setRatingVal] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  // Editing Review States
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editRatingVal, setEditRatingVal] = useState(5);
  const [editComment, setEditComment] = useState('');

  const loadBookDetails = async () => {
    try {
      const bookData = await getBookById(id);
      setBook(bookData);
      const reviewsData = await getBookReviews(id);
      setReviews(reviewsData);
    } catch (err) {
      console.error(err);
      navigate('/404');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookDetails();
  }, [id]);

  const handleQtyChange = (type) => {
    if (type === 'inc') {
      if (quantity < book.stockQuantity) setQuantity(quantity + 1);
    } else {
      if (quantity > 1) setQuantity(quantity - 1);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      navigate(`/login?redirect=/books/${id}`);
      return;
    }
    setAddingCart(true);
    try {
      await addItemToCart(book._id, quantity);
      alert('Book added to cart successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding to cart');
    } finally {
      setAddingCart(false);
    }
  };

  const handleWishlistToggle = async () => {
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
      alert('Error updating wishlist');
    }
  };

  // Submit Review
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');

    if (!comment.trim()) {
      setReviewError('Please write your review comment.');
      return;
    }

    try {
      await addReview(book._id, { rating: ratingVal, comment });
      setReviewSuccess('Review submitted successfully!');
      setComment('');
      setRatingVal(5);
      // Reload book details for updated rating fields and reviews list
      loadBookDetails();
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review');
    }
  };

  // Delete Review
  const handleReviewDelete = async (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        await deleteReview(reviewId);
        loadBookDetails();
      } catch (err) {
        alert('Failed to delete review');
      }
    }
  };

  // Initiate Edit
  const handleEditInit = (review) => {
    setEditingReviewId(review._id);
    setEditRatingVal(review.rating);
    setEditComment(review.comment);
  };

  // Save Edit Review
  const handleReviewEditSave = async (e) => {
    e.preventDefault();
    try {
      await updateReview(editingReviewId, { rating: editRatingVal, comment: editComment });
      setEditingReviewId(null);
      loadBookDetails();
    } catch (err) {
      alert('Failed to update review');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-darkBg">
        <Spinner size="lg" />
      </div>
    );
  }

  const coverUrl = book.coverImage.startsWith('http')
    ? book.coverImage
    : `http://localhost:5000${book.coverImage}`;

  const hasDiscount = book.discountPrice > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12 animate-fade-in">
      {/* Book Core Info Card */}
      <section className="bg-white dark:bg-darkCard rounded-3xl border border-slate-100 dark:border-darkBorder shadow-sm overflow-hidden p-6 md:p-10 flex flex-col md:flex-row gap-10">
        {/* Cover gallery */}
        <div className="md:w-1/3 flex-shrink-0 bg-slate-50 dark:bg-slate-800 rounded-2xl p-6 flex justify-center items-center relative">
          {hasDiscount && (
            <span className="absolute top-4 left-4 bg-rose-500 text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
              Discount Price
            </span>
          )}
          <img
            src={coverUrl}
            alt={book.title}
            className="w-full max-h-[380px] object-contain rounded-lg shadow-md"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400';
            }}
          />
        </div>

        {/* Core Specs */}
        <div className="md:w-2/3 flex flex-col">
          <div className="space-y-4">
            <span className="inline-flex px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/20 text-xs font-semibold text-indigo-500 tracking-wide">
              {book.category?.name || 'Subject'}
            </span>

            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-905 dark:text-white leading-tight">
              {book.title}
            </h1>

            <p className="text-slate-500 dark:text-slate-400 font-medium">by {book.author}</p>

            <div className="flex items-center space-x-4 pt-1">
              <Rating value={book.rating} text={`(${book.numReviews} ratings)`} />
              <span className="text-slate-300">|</span>
              <span className={`text-xs font-bold ${book.stockQuantity > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                {book.stockQuantity > 0 ? `In Stock (${book.stockQuantity} available)` : 'Out of Stock'}
              </span>
            </div>

            <div className="border-t border-b border-slate-100 dark:border-slate-800 py-4 my-2">
              {hasDiscount ? (
                <div className="flex items-baseline space-x-3">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                    ${book.discountPrice.toFixed(2)}
                  </span>
                  <span className="text-sm text-slate-405 line-through">
                    ${book.price.toFixed(2)}
                  </span>
                </div>
              ) : (
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  ${book.price.toFixed(2)}
                </span>
              )}
            </div>

            <p className="text-xs md:text-sm text-slate-600 dark:text-slate-350 leading-relaxed font-normal">
              {book.description}
            </p>
          </div>

          {/* Action box */}
          {book.stockQuantity > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl p-1 bg-slate-50 dark:bg-slate-800">
                <button
                  onClick={() => handleQtyChange('dec')}
                  className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-lg text-slate-500 transition-all active:scale-95"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold text-slate-800 dark:text-white">{quantity}</span>
                <button
                  onClick={() => handleQtyChange('inc')}
                  className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-lg text-slate-500 transition-all active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={addingCart}
                className="flex-grow md:flex-grow-0 px-8 py-3 rounded-xl font-bold bg-primary-600 hover:bg-primary-700 text-white shadow-md shadow-primary-500/10 transition-all flex items-center justify-center space-x-2 active:scale-[0.98]"
              >
                <ShoppingCart className="w-4.5 h-4.5" />
                <span>Add to Cart</span>
              </button>

              <button
                onClick={handleWishlistToggle}
                className={`p-3 rounded-xl border transition-all flex items-center justify-center ${
                  isInWishlist(book._id)
                    ? 'border-rose-100 bg-rose-50 text-rose-500 dark:border-rose-950/20 dark:bg-rose-950/10'
                    : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-500'
                }`}
              >
                <Heart className={`w-5 h-5 ${isInWishlist(book._id) ? 'fill-current' : ''}`} />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Specifications details */}
      <section className="bg-white dark:bg-darkCard rounded-3xl border border-slate-100 dark:border-darkBorder shadow-sm p-6 md:p-8">
        <h2 className="text-base font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4">Specifications</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="flex items-center space-x-3 text-sm">
            <BookOpen className="w-4.5 h-4.5 text-primary-500" />
            <span className="text-slate-500 dark:text-slate-400">ISBN:</span>
            <span className="font-semibold text-slate-800 dark:text-white">{book.isbn}</span>
          </div>

          <div className="flex items-center space-x-3 text-sm">
            <Layers className="w-4.5 h-4.5 text-primary-500" />
            <span className="text-slate-500 dark:text-slate-400">Pages:</span>
            <span className="font-semibold text-slate-800 dark:text-white">{book.pages || 'N/A'}</span>
          </div>

          <div className="flex items-center space-x-3 text-sm">
            <Calendar className="w-4.5 h-4.5 text-primary-500" />
            <span className="text-slate-500 dark:text-slate-400">Published:</span>
            <span className="font-semibold text-slate-800 dark:text-white">
              {book.publicationDate ? new Date(book.publicationDate).toLocaleDateString() : 'N/A'}
            </span>
          </div>

          <div className="flex items-center space-x-3 text-sm">
            <BookOpen className="w-4.5 h-4.5 text-primary-500" />
            <span className="text-slate-500 dark:text-slate-400">Publisher:</span>
            <span className="font-semibold text-slate-800 dark:text-white">{book.publisher || 'N/A'}</span>
          </div>

          <div className="flex items-center space-x-3 text-sm">
            <MessageSquare className="w-4.5 h-4.5 text-primary-500" />
            <span className="text-slate-500 dark:text-slate-400">Language:</span>
            <span className="font-semibold text-slate-800 dark:text-white">{book.language}</span>
          </div>
        </div>
      </section>

      {/* Reviews & Ratings Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Write a Review Form */}
        <div className="bg-white dark:bg-darkCard rounded-3xl border border-slate-100 dark:border-darkBorder shadow-sm p-6 h-fit">
          <h2 className="text-lg font-bold text-slate-850 dark:text-white mb-4">Write a Review</h2>
          {user ? (
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              {reviewError && (
                <div className="bg-rose-50 text-rose-600 px-3 py-2 rounded-xl text-xs font-semibold">{reviewError}</div>
              )}
              {reviewSuccess && (
                <div className="bg-emerald-50 text-emerald-600 px-3 py-2 rounded-xl text-xs font-semibold">{reviewSuccess}</div>
              )}

              {/* Rating selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Your Rating</label>
                <div className="flex space-x-1.5">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setRatingVal(starVal)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          ratingVal >= starVal ? 'text-amber-400 fill-amber-400' : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment text */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Review Description</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your thoughts about this book..."
                  rows="4"
                  className="w-full bg-slate-50 dark:bg-slate-850 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl p-3 outline-none text-xs focus:bg-white focus:border-primary-500"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bg-primary-600 hover:bg-primary-700 text-white rounded-xl py-2 text-xs font-semibold shadow-sm shadow-primary-500/10 transition-all"
              >
                Submit Review
              </button>
            </form>
          ) : (
            <div className="text-center py-6 space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">Please log in to submit a review for this book.</p>
              <button
                onClick={() => navigate(`/login?redirect=/books/${id}`)}
                className="px-5 py-2 text-xs font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-xl"
              >
                Log In Now
              </button>
            </div>
          )}
        </div>

        {/* Reviews List */}
        <div className="lg:col-span-2 bg-white dark:bg-darkCard rounded-3xl border border-slate-100 dark:border-darkBorder shadow-sm p-6 space-y-6">
          <h2 className="text-lg font-bold text-slate-850 dark:text-white">Customer Reviews ({reviews.length})</h2>

          {reviews.length === 0 ? (
            <div className="text-center py-10 text-slate-405">
              <p className="text-sm">No reviews yet. Be the first to review this book!</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 space-y-6">
              {reviews.map((rev) => {
                const isOwner = user && rev.user && rev.user._id === user._id;
                const isEditing = editingReviewId === rev._id;

                return (
                  <div key={rev._id} className="pt-6 first:pt-0 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs uppercase">
                          {rev.user?.name ? rev.user.name.charAt(0) : 'U'}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800 dark:text-white">
                            {rev.user?.name || 'Anonymous User'}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {/* Edit/Delete triggers for owner */}
                      {isOwner && !isEditing && (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEditInit(rev)}
                            className="p-1 hover:text-primary-500 text-slate-400 transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleReviewDelete(rev._id)}
                            className="p-1 hover:text-rose-500 text-slate-400 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {isEditing ? (
                      <form onSubmit={handleReviewEditSave} className="space-y-3 bg-slate-50 dark:bg-slate-850 p-4 rounded-xl">
                        <div className="flex space-x-1">
                          {[1, 2, 3, 4, 5].map((val) => (
                            <button
                              key={val}
                              type="button"
                              onClick={() => setEditRatingVal(val)}
                              className="p-0.5"
                            >
                              <Star
                                className={`w-5 h-5 ${
                                  editRatingVal >= val ? 'text-amber-400 fill-amber-400' : 'text-slate-350'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                        <textarea
                          value={editComment}
                          onChange={(e) => setEditComment(e.target.value)}
                          rows="3"
                          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-750 rounded-xl p-2 text-xs outline-none focus:border-primary-500 text-slate-800 dark:text-white"
                        ></textarea>
                        <div className="flex space-x-2 justify-end">
                          <button
                            type="button"
                            onClick={() => setEditingReviewId(null)}
                            className="px-3 py-1 bg-slate-200 dark:bg-slate-700 text-[10px] font-bold rounded-lg text-slate-700 dark:text-slate-250"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-3 py-1 bg-primary-600 text-[10px] font-bold rounded-lg text-white"
                          >
                            Save
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="space-y-1.5">
                        <Rating value={rev.rating} />
                        <p className="text-xs text-slate-650 dark:text-slate-300 leading-relaxed font-normal">
                          {rev.comment}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default BookDetails;
