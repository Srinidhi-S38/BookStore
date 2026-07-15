import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, CheckCircle, Lock, ShoppingBag, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { placeOrder, payOrder } from '../services/api';
import Spinner from '../components/Spinner';

const Checkout = () => {
  const navigate = useNavigate();
  const {
    cart,
    subtotal,
    taxPrice,
    shippingPrice,
    totalPrice,
    clearUserCart,
  } = useCart();

  // Address form states
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United States');

  // Order status
  const [loading, setLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [processingText, setProcessingText] = useState('');

  const items = cart?.items || [];

  const handlePlaceOrderSubmit = async (e) => {
    e.preventDefault();

    if (!address || !city || !postalCode || !country) {
      alert('Please fill out all address fields');
      return;
    }

    if (items.length === 0) {
      alert('Your cart is empty');
      return;
    }

    setLoading(true);
    setProcessingText('Creating your order...');

    try {
      // 1. Format order items
      const orderItems = items.map((item) => ({
        book: item.book._id,
        quantity: item.quantity,
        price: item.price,
      }));

      // 2. Submit order creation
      const createdOrder = await placeOrder({
        orderItems,
        shippingAddress: { address, city, postalCode, country },
        itemsPrice: subtotal,
        taxPrice,
        shippingPrice,
        totalPrice,
      });

      // 3. Trigger mock payment simulation
      setProcessingText('Authorizing credit card and processing transaction...');
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // 4. Update order to paid
      await payOrder(createdOrder._id, {
        id: `MOCK_TXN_PORTAL_${Date.now()}`,
        status: 'COMPLETED',
      });

      setPaymentSuccess(true);
      setProcessingText('Payment successful! Syncing account...');

      // 5. Clear cart local context
      await clearUserCart();

      // 6. Redirect to order details
      setTimeout(() => {
        navigate(`/orders`);
      }, 2000);
    } catch (err) {
      alert(err.response?.data?.message || 'Error checking out');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[85vh] flex flex-col justify-center items-center px-4 bg-slate-50 dark:bg-darkBg">
        <div className="bg-white dark:bg-darkCard rounded-3xl border border-slate-100 dark:border-darkBorder shadow-xl p-8 max-w-sm w-full text-center space-y-6 animate-fade-in">
          {paymentSuccess ? (
            <div className="flex justify-center text-emerald-500 animate-bounce">
              <CheckCircle className="w-16 h-16" />
            </div>
          ) : (
            <Spinner size="lg" />
          )}
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Checkout Processing</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{processingText}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 dark:text-white mb-8">Secure Checkout</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* SHIPPING FORM */}
        <form onSubmit={handlePlaceOrderSubmit} className="flex-grow space-y-6">
          <div className="bg-white dark:bg-darkCard border border-slate-100 dark:border-darkBorder rounded-3xl p-6 md:p-8 space-y-5 shadow-sm">
            <h2 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <ShoppingBag className="w-4.5 h-4.5 text-primary-500" /> Shipping Details
            </h2>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-650 dark:text-slate-400 uppercase">Street Address</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="123 Main St, Apt 4B"
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 outline-none text-xs focus:bg-white focus:border-primary-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-650 dark:text-slate-400 uppercase">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="New York"
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 outline-none text-xs focus:bg-white focus:border-primary-500 transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-650 dark:text-slate-400 uppercase">Postal Code</label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="10001"
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 outline-none text-xs focus:bg-white focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-650 dark:text-slate-400 uppercase">Country</label>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="United States"
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 outline-none text-xs focus:bg-white focus:border-primary-500 transition-colors"
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-darkCard border border-slate-100 dark:border-darkBorder rounded-3xl p-6 md:p-8 space-y-5 shadow-sm">
            <h2 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <CreditCard className="w-4.5 h-4.5 text-primary-500" /> Mock Payment Portal
            </h2>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Checkout transactions are mock-simulated with full processing delay animations to verify database integrations before deploying Stripe/Razorpay SDKs.
            </p>

            <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100 dark:border-indigo-950/20 flex items-center space-x-3 text-xs text-indigo-700 dark:text-indigo-300">
              <ShieldCheck className="w-5 h-5 flex-shrink-0" />
              <span>Simulated Payment Engine Enabled. No actual credit details are required.</span>
            </div>

            <button
              type="submit"
              className="w-full bg-primary-600 hover:bg-primary-700 text-white rounded-xl py-3 font-bold shadow-md shadow-primary-500/10 transition-all flex items-center justify-center space-x-2 active:scale-[0.98]"
            >
              <Lock className="w-4 h-4" />
              <span>Authorize & Place Order (${totalPrice.toFixed(2)})</span>
            </button>
          </div>
        </form>

        {/* ORDER SUMMARY */}
        <div className="lg:w-80 flex-shrink-0">
          <div className="bg-white dark:bg-darkCard border border-slate-100 dark:border-darkBorder rounded-3xl p-6 space-y-5 shadow-sm sticky top-24">
            <h2 className="text-sm font-bold text-slate-850 dark:text-white uppercase tracking-wider">Checkout Items</h2>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[220px] overflow-y-auto pr-1">
              {items.map((item) => {
                const book = item.book;
                return (
                  <div key={item._id} className="py-3 flex justify-between text-xs gap-3">
                    <span className="text-slate-650 dark:text-slate-400 line-clamp-1">{book.title} (x{item.quantity})</span>
                    <span className="font-semibold text-slate-800 dark:text-white">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3.5 text-xs text-slate-605 dark:text-slate-400">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-semibold text-slate-800 dark:text-white">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (8%)</span>
                <span className="font-semibold text-slate-800 dark:text-white">${taxPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-semibold text-slate-800 dark:text-white">
                  {shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}
                </span>
              </div>
              <div className="border-t border-slate-100 dark:border-slate-850 pt-4 flex justify-between text-sm font-extrabold text-slate-900 dark:text-white">
                <span>Order Total</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
