import FoodListing from '../models/FoodListing.js';
import Transaction from '../models/Transaction.js';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { emitMarketplaceUpdate } from '../utils/socket.js';

export const users = asyncHandler(async (req, res) => {
  const allUsers = await User.find().select('-password').sort({ createdAt: -1 });
  res.json(allUsers);
});

export const adminListings = asyncHandler(async (req, res) => {
  const listings = await FoodListing.find()
    .populate('donorId', 'name email phone organizationName')
    .populate('claimedBy', 'name email phone organizationName')
    .sort({ createdAt: -1 });
  res.json(listings);
});

export const removeListing = asyncHandler(async (req, res) => {
  const listing = await FoodListing.findByIdAndUpdate(
    req.params.id,
    { status: 'Archived' },
    { new: true }
  );

  if (!listing) return res.status(404).json({ message: 'Listing not found' });

  await Transaction.updateOne({ foodId: listing._id }, { status: 'Archived' });
  emitMarketplaceUpdate('listing:archived', listing);
  res.json({ message: 'Listing removed', listing });
});
