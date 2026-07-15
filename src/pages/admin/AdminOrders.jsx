import { useState, useEffect } from 'react';
import { getOrders, updateOrderStatus } from '../../services/api';
import Spinner from '../../components/Spinner';

const STATUS_OPTIONS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

const statusStyle = {
  pending: 'bg-amber-100 text-amber-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-600',
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await getOrders();
      setOrders(data.orders || data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
    } catch (e) { console.error(e); }
    finally { setUpdatingId(null); }
  };

  const filtered = orders.filter(o => {
    const matchesSearch =
      o._id?.toLowerCase().includes(search.toLowerCase()) ||
      o.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      o.user?.email?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus ? o.status === filterStatus : true;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Manage Orders</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">{orders.length} total orders</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          <input
            type="text"
            placeholder="Search by order ID or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-3 border border-slate-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="px-4 py-3 border border-slate-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map(s => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : (
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-slate-400">No orders found.</div>
          ) : filtered.map((order) => (
            <div key={order._id} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
              {/* Order Header */}
              <div
                className="flex flex-wrap items-center justify-between p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors gap-3"
                onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}
              >
                <div className="flex items-center gap-4">
                  <div>
                    <p className="font-mono text-sm font-bold text-slate-800 dark:text-white">
                      #{order._id?.slice(-8).toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {order.user?.name || 'Customer'} · {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusStyle[order.status]}`}>
                    {order.status}
                  </span>
                  <span className="font-bold text-slate-800 dark:text-white">
                    ${(order.totalAmount || 0).toFixed(2)}
                  </span>
                  <span className="text-slate-400 text-lg">{expandedOrder === order._id ? '▲' : '▼'}</span>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedOrder === order._id && (
                <div className="border-t border-slate-100 dark:border-slate-700 p-5 space-y-4 animate-fade-in">
                  {/* Order Items */}
                  <div>
                    <h4 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">Items</h4>
                    <div className="space-y-2">
                      {(order.items || order.orderItems || []).map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3">
                          <img
                            src={item.book?.coverImage || item.coverImage || `https://picsum.photos/seed/${item.book?._id || idx}/32/44`}
                            alt={item.book?.title || item.title}
                            className="w-8 h-11 object-cover rounded"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-800 dark:text-white truncate">
                              {item.book?.title || item.title}
                            </p>
                            <p className="text-xs text-slate-400">Qty: {item.quantity} × ${item.price}</p>
                          </div>
                          <p className="text-sm font-bold text-slate-800 dark:text-white">
                            ${(item.quantity * item.price).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shipping & Payment */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1">Shipping Address</h4>
                      {order.shippingAddress ? (
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}, {order.shippingAddress.country}
                        </p>
                      ) : <p className="text-sm text-slate-400">—</p>}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1">Payment</h4>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {order.paymentMethod || '—'} · {order.isPaid ? '✅ Paid' : '❌ Unpaid'}
                      </p>
                    </div>
                  </div>

                  {/* Status Update */}
                  <div className="flex items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-700">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Update Status:</span>
                    <div className="flex flex-wrap gap-2">
                      {STATUS_OPTIONS.map(s => (
                        <button
                          key={s}
                          onClick={() => handleStatusChange(order._id, s)}
                          disabled={order.status === s || updatingId === order._id}
                          className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                            order.status === s
                              ? `${statusStyle[s]} opacity-100 cursor-default`
                              : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                          } disabled:opacity-50`}
                        >
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </button>
                      ))}
                    </div>
                    {updatingId === order._id && <Spinner />}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
