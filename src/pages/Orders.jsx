import React, { useState, useEffect } from 'react';
import { getMyOrders } from '../services/api';
import { Package, Calendar, ChevronDown, ChevronUp, MapPin, CheckCircle, Clock } from 'lucide-react';
import Spinner from '../components/Spinner';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await getMyOrders();
        setOrders(data);
      } catch (err) {
        console.error('Error fetching orders', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const toggleExpand = (orderId) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
    } else {
      setExpandedOrderId(orderId);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30';
      case 'Confirmed':
        return 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/30';
      case 'Shipped':
        return 'bg-indigo-50 text-indigo-600 border-indigo-100 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/30';
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30';
      case 'Cancelled':
        return 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-105';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-darkBg">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      <div>
        <h1 className="text-xl md:text-2xl font-extrabold text-slate-805 dark:text-white">Order History</h1>
        <p className="text-xs text-slate-550 dark:text-slate-400 mt-0.5">Track and review your purchases</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-darkCard border border-slate-100 dark:border-darkBorder rounded-3xl max-w-xl mx-auto p-8 space-y-4">
          <div className="inline-flex p-4 bg-slate-50 dark:bg-slate-800 text-slate-400 rounded-full">
            <Package className="w-10 h-10" />
          </div>
          <h2 className="text-lg font-bold text-slate-850 dark:text-white">No Purchases Found</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
            You haven't placed any orders yet. Visit our store to find books and complete checkout.
          </p>
        </div>
      ) : (
        <div className="space-y-4 max-w-4xl">
          {orders.map((order) => {
            const isExpanded = expandedOrderId === order._id;
            const dateStr = new Date(order.createdAt).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            });

            return (
              <div
                key={order._id}
                className="bg-white dark:bg-darkCard border border-slate-100 dark:border-darkBorder rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                {/* Header Card Row */}
                <div
                  onClick={() => toggleExpand(order._id)}
                  className="p-5 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/20 select-none"
                >
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-primary-50 dark:bg-primary-950/20 text-primary-550 dark:text-primary-400 rounded-xl">
                      <Package className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-white">Order #{order._id.substring(18)}</p>
                      <div className="flex items-center space-x-1.5 mt-0.5 text-[10px] text-slate-400">
                        <Calendar className="w-3 h-3" />
                        <span>{dateStr}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    {/* Status Badge */}
                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${getStatusColor(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus}
                    </span>

                    {/* Paid status badge */}
                    {order.isPaid ? (
                      <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-950/15 border border-emerald-100 dark:border-emerald-900/30 px-2.5 py-1 rounded-full flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5 fill-current" /> Paid
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-amber-500 bg-amber-50 dark:bg-amber-950/15 border border-amber-100 dark:border-amber-900/30 px-2.5 py-1 rounded-full flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> Pending Payment
                      </span>
                    )}

                    {/* Price */}
                    <span className="font-extrabold text-sm text-slate-850 dark:text-white">${order.totalPrice.toFixed(2)}</span>

                    <div>{isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}</div>
                  </div>
                </div>

                {/* Collapsible Details */}
                {isExpanded && (
                  <div className="border-t border-slate-100 dark:border-slate-800 p-5 bg-slate-50/50 dark:bg-slate-800/10 space-y-5 animate-fade-in">
                    {/* Address details */}
                    <div className="flex items-start space-x-2 text-xs">
                      <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                      <div>
                        <p className="font-bold text-slate-750 dark:text-slate-305">Shipping Address:</p>
                        <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                          {order.shippingAddress.address}, {order.shippingAddress.city},{' '}
                          {order.shippingAddress.postalCode}, {order.shippingAddress.country}
                        </p>
                      </div>
                    </div>

                    {/* Items grid */}
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-350">Purchased Items:</p>
                      <div className="space-y-2">
                        {order.orderItems.map((item) => {
                          const book = item.book;
                          if (!book) return null;
                          const coverUrl = book.coverImage?.startsWith('http')
                            ? book.coverImage
                            : `http://localhost:5000${book.coverImage}`;

                          return (
                            <div
                              key={item._id}
                              className="flex items-center justify-between p-3 bg-white dark:bg-darkCard border border-slate-100 dark:border-darkBorder rounded-xl text-xs"
                            >
                              <div className="flex items-center space-x-3">
                                <img
                                  src={coverUrl}
                                  alt={book.title}
                                  className="w-8 h-10 object-cover rounded-md"
                                  onError={(e) => {
                                    e.target.src = 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=100';
                                  }}
                                />
                                <div>
                                  <p className="font-bold text-slate-800 dark:text-white line-clamp-1">{book.title}</p>
                                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">Qty: {item.quantity}</p>
                                </div>
                              </div>
                              <span className="font-semibold text-slate-800 dark:text-white">
                                ${(item.price * item.quantity).toFixed(2)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Cost Breakdown */}
                    <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800 flex justify-end">
                      <div className="w-56 space-y-1.5 text-[11px] text-slate-550 dark:text-slate-400">
                        <div className="flex justify-between">
                          <span>Items Price</span>
                          <span>${order.itemsPrice.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Tax Price</span>
                          <span>${order.taxPrice.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Shipping Price</span>
                          <span>${order.shippingPrice.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-xs font-bold text-slate-800 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-700">
                          <span>Grand Total</span>
                          <span>${order.totalPrice.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Orders;
