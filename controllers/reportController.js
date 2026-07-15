const Order = require('../models/Order');
const Book = require('../models/Book');
const User = require('../models/User');

// @desc    Get Admin Dashboard Stats & Graphs
// @route   GET /api/reports/stats
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const totalBooks = await Book.countDocuments({});
    const totalUsers = await User.countDocuments({});
    const totalOrders = await Order.countDocuments({});

    // Calculate total revenue from paid orders
    const revenueResult = await Order.aggregate([
      { $match: { isPaid: true } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalPrice' },
        },
      },
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // Best selling books aggregation
    const bestSellers = await Order.aggregate([
      { $match: { isPaid: true } },
      { $unwind: '$orderItems' },
      {
        $group: {
          _id: '$orderItems.book',
          totalSold: { $sum: '$orderItems.quantity' },
          totalRevenue: { $sum: { $multiply: ['$orderItems.quantity', '$orderItems.price'] } },
        },
      },
      { $sort: { totalSold: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'books',
          localField: '_id',
          foreignField: '_id',
          as: 'bookInfo',
        },
      },
      { $unwind: '$bookInfo' },
      {
        $project: {
          _id: 1,
          totalSold: 1,
          totalRevenue: 1,
          title: '$bookInfo.title',
          author: '$bookInfo.author',
          coverImage: '$bookInfo.coverImage',
          price: '$bookInfo.price',
        },
      },
    ]);

    // Low stock books (<= 5)
    const lowStockBooks = await Book.find({ stockQuantity: { $lte: 5 } })
      .populate('category', 'name')
      .limit(5);

    // Monthly Sales Chart Data
    const monthlySales = await Order.aggregate([
      { $match: { isPaid: true } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          revenue: { $sum: '$totalPrice' },
          ordersCount: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]);

    const formattedMonthlySales = monthlySales.map(item => {
      const months = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
      ];
      const monthIndex = item._id.month - 1;
      return {
        month: `${months[monthIndex]} ${item._id.year}`,
        revenue: Number(item.revenue.toFixed(2)),
        orders: item.ordersCount,
      };
    });

    res.json({
      summary: {
        totalBooks,
        totalUsers,
        totalOrders,
        totalRevenue: Number(totalRevenue.toFixed(2)),
      },
      bestSellers,
      lowStockBooks,
      monthlySales: formattedMonthlySales,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
};
