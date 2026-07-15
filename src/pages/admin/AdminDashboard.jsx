import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardStats, getOrders, getLowStockBooks } from '../../services/api';
import Spinner from '../../components/Spinner';

const StatCard = ({ title, value, icon, color, change }) => (
  <div className={`bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700`}>
    <div className="flex items-center justify-between mb-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>
        {icon}
      </div>
      {change !== undefined && (
        <span className={`text-sm font-medium ${change >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
          {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
        </span>
      )}
    </div>
    <p className="text-3xl font-bold text-slate-800 dark:text-white">{value}</p>
    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{title}</p>
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, ordersData, stockData] = await Promise.all([
          getDashboardStats(),
          getOrders(),
          getLowStockBooks(),
        ]);
        setStats(statsData);
        setRecentOrders((ordersData.orders || ordersData).slice(0, 5));
        setLowStock(stockData || []);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center min-h-[60vh]"><Spinner /></div>;
  }

  const statusColor = {
    pending: 'bg-amber-100 text-amber-700',
    processing: 'bg-blue-100 text-blue-700',
    shipped: 'bg-indigo-100 text-indigo-700',
    delivered: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Admin Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <StatCard
          title="Total Revenue"
          value={`$${(stats?.totalRevenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon="💰"
          color="bg-emerald-50 dark:bg-emerald-900/30"
        />
        <StatCard
          title="Total Orders"
          value={stats?.totalOrders || 0}
          icon="📦"
          color="bg-blue-50 dark:bg-blue-900/30"
        />
        <StatCard
          title="Total Books"
          value={stats?.totalBooks || 0}
          icon="📚"
          color="bg-violet-50 dark:bg-violet-900/30"
        />
        <StatCard
          title="Total Users"
          value={stats?.totalUsers || 0}
          icon="👥"
          color="bg-amber-50 dark:bg-amber-900/30"
        />
      </div>

      {/* Quick Nav Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          { label: 'Manage Books', to: '/admin/books', icon: '📚', bg: 'from-violet-500 to-purple-600' },
          { label: 'Manage Users', to: '/admin/users', icon: '👥', bg: 'from-blue-500 to-indigo-600' },
          { label: 'Manage Orders', to: '/admin/orders', icon: '📦', bg: 'from-emerald-500 to-teal-600' },
          { label: 'Categories', to: '/admin/categories', icon: '🏷️', bg: 'from-amber-500 to-orange-600' },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`bg-gradient-to-br ${item.bg} text-white rounded-2xl p-5 text-center shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-200`}
          >
            <div className="text-3xl mb-2">{item.icon}</div>
            <p className="font-semibold text-sm">{item.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">Recent Orders</h2>
            <Link to="/admin/orders" className="text-violet-600 dark:text-violet-400 text-sm font-medium hover:underline">
              View All
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-slate-400 text-center py-6">No orders yet.</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-0"
                >
                  <div>
                    <p className="font-medium text-slate-800 dark:text-white text-sm">
                      #{order._id?.slice(-8).toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-400">
                      {order.user?.name || 'Customer'} · {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor[order.status] || 'bg-slate-100 text-slate-600'}`}>
                      {order.status}
                    </span>
                    <span className="font-bold text-sm text-slate-800 dark:text-white">
                      ${(order.totalAmount || 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">Low Stock Alert</h2>
            <Link to="/admin/books" className="text-violet-600 dark:text-violet-400 text-sm font-medium hover:underline">
              Manage Books
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="text-slate-400 text-center py-6">✅ All books are well-stocked.</p>
          ) : (
            <div className="space-y-3">
              {lowStock.slice(0, 5).map((book) => (
                <div
                  key={book._id}
                  className="flex items-center gap-3 py-3 border-b border-slate-100 dark:border-slate-700 last:border-0"
                >
                  <img
                    src={book.coverImage || `https://picsum.photos/seed/${book._id}/40/50`}
                    alt={book.title}
                    className="w-10 h-12 object-cover rounded-lg"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800 dark:text-white text-sm truncate">{book.title}</p>
                    <p className="text-xs text-slate-400">{book.author}</p>
                  </div>
                  <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded-full">
                    {book.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
