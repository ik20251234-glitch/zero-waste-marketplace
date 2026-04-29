import FoodListing from '../models/FoodListing.js';
import ImpactStats from '../models/ImpactStats.js';
import Transaction from '../models/Transaction.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { emitMarketplaceUpdate } from '../utils/socket.js';

const defaultExpiryHours = () => Number(process.env.DEFAULT_EXPIRY_HOURS || 4);

const populateListing = (query) =>
  query
    .populate('donorId', 'name email phone organizationName')
    .populate('claimedBy', 'name email phone organizationName');

export const createFood = asyncHandler(async (req, res) => {
  const preparationTime = new Date(req.body.preparationTime);
  const expiryTime = req.body.expiryTime
    ? new Date(req.body.expiryTime)
    : new Date(preparationTime.getTime() + defaultExpiryHours() * 60 * 60 * 1000);

  if (Number.isNaN(preparationTime.getTime()) || Number.isNaN(expiryTime.getTime())) {
    return res.status(422).json({ message: 'Preparation and expiry times must be valid dates' });
  }

  if (expiryTime <= new Date()) {
    return res.status(422).json({ message: 'Expiry time must be in the future' });
  }

  if (expiryTime <= preparationTime) {
    return res.status(422).json({ message: 'Expiry time must be after preparation time' });
  }

  const listing = await FoodListing.create({
    ...req.body,
    preparationTime,
    expiryTime,
    donorId: req.user._id,
    status: 'Available'
  });

  const populated = await populateListing(FoodListing.findById(listing._id));
  emitMarketplaceUpdate('listing:created', populated);
  res.status(201).json(populated);
});

export const getAllFood = asyncHandler(async (req, res) => {
  const { foodType, status, q, minQuantity, urgency } = req.query;
  const filter = {};

  if (foodType) filter.foodType = foodType;
  if (status) filter.status = status;
  if (minQuantity) filter.quantity = { $gte: Number(minQuantity) };
  if (q) filter.$text = { $search: q };
  if (urgency === 'urgent') {
    filter.expiryTime = { $lte: new Date(Date.now() + 2 * 60 * 60 * 1000), $gt: new Date() };
    filter.status = status || 'Available';
  }

  const listings = await populateListing(FoodListing.find(filter).sort({ expiryTime: 1, createdAt: -1 }));
  res.json(listings);
});

export const getFoodById = asyncHandler(async (req, res) => {
  const listing = await populateListing(FoodListing.findById(req.params.id));
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  res.json(listing);
});

export const updateFood = asyncHandler(async (req, res) => {
  const listing = await FoodListing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });

  if (!listing.donorId.equals(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Only the donor can update this listing' });
  }

  if (listing.status !== 'Available') {
    return res.status(409).json({ message: 'Only available listings can be edited' });
  }

  const allowed = [
    'title',
    'description',
    'foodType',
    'quantity',
    'preparationTime',
    'expiryTime',
    'pickupLocation',
    'contactNumber',
    'specialInstructions'
  ];

  allowed.forEach((field) => {
    if (req.body[field] !== undefined) listing[field] = req.body[field];
  });

  if (listing.expiryTime <= new Date()) {
    return res.status(422).json({ message: 'Expired food cannot remain active' });
  }

  await listing.save();
  const populated = await populateListing(FoodListing.findById(listing._id));
  emitMarketplaceUpdate('listing:updated', populated);
  res.json(populated);
});

export const deleteFood = asyncHandler(async (req, res) => {
  const listing = await FoodListing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });

  if (!listing.donorId.equals(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Only the donor or admin can delete this listing' });
  }

  listing.status = 'Archived';
  await listing.save();
  await Transaction.updateOne({ foodId: listing._id }, { status: 'Archived' });

  const populated = await populateListing(FoodListing.findById(listing._id));
  emitMarketplaceUpdate('listing:archived', populated);
  res.json({ message: 'Listing archived', listing: populated });
});

export const claimFood = asyncHandler(async (req, res) => {
  const listing = await FoodListing.findOneAndUpdate(
    {
      _id: req.params.id,
      status: 'Available',
      claimedBy: { $exists: false },
      expiryTime: { $gt: new Date() }
    },
    {
      $set: {
        status: 'Claimed',
        claimedBy: req.user._id
      }
    },
    { new: true }
  );

  if (!listing) {
    return res.status(409).json({ message: 'Food is expired, unavailable, or already claimed' });
  }

  await Transaction.create({
    foodId: listing._id,
    donorId: listing.donorId,
    ngoId: req.user._id,
    status: 'Claimed'
  });

  const populated = await populateListing(FoodListing.findById(listing._id));
  emitMarketplaceUpdate('listing:claimed', populated);
  res.json(populated);
});

export const completeFood = asyncHandler(async (req, res) => {
  const listing = await FoodListing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });

  const canComplete =
    req.user.role === 'admin' ||
    listing.donorId.equals(req.user._id) ||
    listing.claimedBy?.equals(req.user._id);

  if (!canComplete) {
    return res.status(403).json({ message: 'Only the donor, claiming NGO, or admin can complete pickup' });
  }

  if (listing.status !== 'Claimed') {
    return res.status(409).json({ message: 'Only claimed food can be marked collected' });
  }

  listing.status = 'Collected';
  await listing.save();

  await Transaction.findOneAndUpdate(
    { foodId: listing._id },
    { status: 'Collected', collectedAt: new Date() },
    { new: true }
  );

  await ImpactStats.findOneAndUpdate(
    { userId: listing.donorId },
    { $inc: { totalMealsDonated: listing.quantity, totalDonations: 1, totalCollected: 1 } },
    { upsert: true }
  );

  if (listing.claimedBy) {
    await ImpactStats.findOneAndUpdate(
      { userId: listing.claimedBy },
      { $inc: { totalMealsDonated: listing.quantity, totalCollected: 1 } },
      { upsert: true }
    );
  }

  const populated = await populateListing(FoodListing.findById(listing._id));
  emitMarketplaceUpdate('listing:collected', populated);
  res.json(populated);
});
