const Product = require('../models/Product');
const Ticket = require('../models/Ticket');
const Purchase = require('../models/Purchase');
const BotSubscription = require('../models/BotSubscription');

async function getDashboardSummary(req, res) {
  const isAdmin = req.user.role === 'admin';
  const userFilter = isAdmin ? {} : { userId: req.user.id };

  const [
    totalProducts,
    totalTickets,
    openTickets,
    totalPurchases,
    activeSubscriptions,
    revenueAgg
  ] = await Promise.all([
    Product.countDocuments(isAdmin ? {} : { sellerId: req.user.id }),
    Ticket.countDocuments(userFilter),
    Ticket.countDocuments({ ...userFilter, status: 'open' }),
    Purchase.countDocuments(isAdmin ? {} : { userId: req.user.id }),
    BotSubscription.countDocuments({ ...(isAdmin ? {} : { userId: req.user.id }), status: 'active' }),
    Purchase.aggregate([
      { $match: isAdmin ? {} : { userId: req.user.id } },
      { $group: { _id: null, totalRevenue: { $sum: '$amount' } } }
    ])
  ]);

  return res.status(200).json({
    totalProducts,
    totalTickets,
    openTickets,
    totalPurchases,
    activeSubscriptions,
    totalRevenue: revenueAgg?.[0]?.totalRevenue || 0
  });
}

module.exports = {
  getDashboardSummary
};
