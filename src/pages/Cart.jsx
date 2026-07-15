import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ArrowLeft, ShoppingCart, Plus, Minus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import Spinner from '../components/Spinner';

const Cart = () => {
  const navigate = useNavigate();
  const {
    cart,
    loading,
    subtotal,
    taxPrice,
    shippingPrice,
    totalPrice,
    updateItemQty,
    removeItem,
    clearUserCart,
  } = useCart();

  const handleQtyChange = async (bookId, currentQty, maxStock, type) => {
    let newQty = type === 'inc' ? currentQty + 1 : currentQty - 1;
    if (newQty < 1) return;
    if (newQty > maxStock) {
      alert(`Cannot add more. Only ${maxStock} items left in stock.`);
      return;
    }

    try {
      await updateItemQty(bookId, newQty);
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating quantity');
    }
  };

  const handleRemove = async (bookId) => {
    if (window.confirm('Remove this book from your cart?')) {
      try {
        await removeItem(bookId);
      } catch (err) {
        alert('Failed to remove item');
      }
    }
  };

  const handleClear = async () => {
    if (window.confirm('Are you sure you want to clear your entire cart?')) {
      try {
        await clearUserCart();
      } catch (err) {
        alert('Failed to clear cart');
      }
    }
  };

  if (loading && !cart) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-darkBg">
        <Spinner size="lg" />
      </div>
    );
  }

  const items = cart?.items || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 dark:text-white mb-8">Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-darkCard border border-slate-100 dark:border-darkBorder rounded-3xl max-w-xl mx-auto p-8 space-y-4 shadow-sm">
          <div className="inline-flex p-4 bg-primary-50 dark:bg-primary-950/20 text-primary-500 rounded-full">
            <ShoppingCart className="w-10 h-10" />
          </div>
          <h2 className="text-lg font-bold text-slate-850 dark:text-white">Your Cart is Empty</h2>
          <p className="text-xs text-slate-550 dark:text-slate-400 max-w-xs mx-auto">
            Looks like you haven't added any books to your cart yet. Take a look at our rich collection.
          </p>
          <div className="pt-2">
            <Link
              to="/books"
              className="inline-flex items-center space-x-1.5 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-primary-500/10"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Browse Catalog</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8">
          {/* ITEMS LIST */}
          <div className="flex-grow space-y-4">
            <div className="flex justify-between items-center bg-slate-100/50 dark:bg-slate-800/40 p-4 rounded-2xl">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                Items count: {items.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
              <button
                onClick={handleClear}
                className="text-xs font-bold text-rose-500 hover:underline flex items-center space-x-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Cart</span>
              </button>
            </div>

            <div className="space-y-4">
              {items.map((item) => {
                const book = item.book;
                if (!book) return null;

                const coverUrl = book.coverImage?.startsWith('http')
                  ? book.coverImage
                  : `http://localhost:5000${book.coverImage}`;

                return (
                  <div
                    key={item._id}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-white dark:bg-darkCard border border-slate-100 dark:border-darkBorder rounded-2xl gap-4 shadow-sm"
                  >
                    <div className="flex items-center space-x-4">
                      {/* Image */}
                      <Link
                        to={`/books/${book._id}`}
                        className="w-16 h-20 bg-slate-50 dark:bg-slate-800 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center border border-slate-100 dark:border-slate-800"
                      >
                        <img
                          src={coverUrl}
                          alt={book.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=100';
                          }}
                        />
                      </Link>

                      {/* Description */}
                      <div>
                        <Link
                          to={`/books/${book._id}`}
                          className="font-bold text-sm text-slate-800 dark:text-white hover:text-primary-500 transition-colors line-clamp-1"
                        >
                          {book.title}
                        </Link>
                        <p className="text-xs text-slate-550 dark:text-slate-400 mt-0.5">
                          by {book.author}
                        </p>
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-2">
                          ${item.price.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {/* Quantity selectors & Action */}
                    <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 dark:border-slate-800">
                      <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl p-1 bg-slate-50 dark:bg-slate-800">
                        <button
                          onClick={() => handleQtyChange(book._id, item.quantity, book.stockQuantity, 'dec')}
                          className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded-lg text-slate-500 active:scale-90"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-bold text-slate-800 dark:text-white">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleQtyChange(book._id, item.quantity, book.stockQuantity, 'inc')}
                          className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded-lg text-slate-500 active:scale-90"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center space-x-4">
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white min-w-[70px] text-right">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                        <button
                          onClick={() => handleRemove(book._id)}
                          className="p-2 text-slate-400 hover:text-rose-500 rounded-xl transition-colors hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SUMMARY SIDEBAR */}
          <div className="lg:w-80 flex-shrink-0">
            <div className="bg-white dark:bg-darkCard border border-slate-100 dark:border-darkBorder rounded-3xl p-6 space-y-6 shadow-sm sticky top-24">
              <h2 className="text-sm font-bold text-slate-850 dark:text-white uppercase tracking-wider">Order Summary</h2>

              <div className="space-y-3.5 text-xs text-slate-650 dark:text-slate-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-800 dark:text-white">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Tax (8%)</span>
                  <span className="font-semibold text-slate-800 dark:text-white">${taxPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping Fee</span>
                  <span className="font-semibold text-slate-800 dark:text-white">
                    {shippingPrice === 0 ? (
                      <span className="text-emerald-500 font-bold">FREE</span>
                    ) : (
                      `$${shippingPrice.toFixed(2)}`
                    )}
                  </span>
                </div>
                {shippingPrice > 0 && (
                  <p className="text-[10px] text-slate-450 dark:text-slate-500 leading-normal bg-indigo-50/50 dark:bg-indigo-950/10 p-2 rounded-lg">
                    Tip: Add ${(50.0 - subtotal).toFixed(2)} more to unlock free shipping!
                  </p>
                )}
                <div className="border-t border-slate-100 dark:border-slate-850 pt-4 flex justify-between text-sm font-extrabold text-slate-900 dark:text-white">
                  <span>Grand Total</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white rounded-xl py-3 font-bold shadow-md shadow-primary-500/10 transition-all flex items-center justify-center space-x-2 active:scale-[0.98]"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
