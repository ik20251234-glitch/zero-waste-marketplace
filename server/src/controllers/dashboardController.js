import FoodListing from '../models/FoodListing.js';
import Transaction from '../models/Transaction.js';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const lastSevenDays = () => {
  const days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    days.push(date);
  }
  return days;
};

export const stats = asyncHandler(async (req, res) => {
  const baseMatch =
    req.user.role === 'donor'
      ? { donorId: req.user._id }
      : req.user.role === 'ngo'
        ? { ngoId: req.user._id }
        : {};

  const listingMatch =
    req.user.role === 'donor'
      ? { donorId: req.user._id }
      : req.user.role === 'ngo'
        ? { claimedBy: req.user._id }
        : {};

  const [totalDonations, successfulPickups, meals, activeNgos, daily] = await Promise.all([
    FoodListing.countDocuments(listingMatch),
    FoodListing.countDocuments({ ...listingMatch, status: 'Collected' }),
    FoodListing.aggregate([
      { $match: { ...listingMatch, status: 'Collected' } },
      { $group: { _id: null, total: { $sum: '$quantity' } } }
    ]),
    User.countDocuments({ role: 'ngo' }),
    Transaction.aggregate([
      { $match: { ...baseMatch, status: 'Collected' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$collectedAt' } },
          meals: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ])
  ]);

  const dailyMap = new Map(daily.map((entry) => [entry._id, entry.meals]));
  const chart = lastSevenDays().map((date) => {
    const key = date.toISOString().slice(0, 10);
    return { date: key, pickups: dailyMap.get(key) || 0 };
  });

  res.json({
    totalMealsSaved: meals[0]?.total || 0,
    totalDonations,
    successfulPickups,
    activeNgos,
    chart
  });
});

export const history = asyncHandler(async (req, res) => {
  const filter =
    req.user.role === 'donor'
      ? { donorId: req.user._id }
      : req.user.role === 'ngo'
        ? { ngoId: req.user._id }
        : {};

  const transactions = await Transaction.find(filter)
    .populate('foodId')
    .populate('donorId', 'name email phone organizationName')
    .populate('ngoId', 'name email phone organizationName')
    .sort({ createdAt: -1 });

  res.json(transactions);
});
