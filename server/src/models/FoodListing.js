import mongoose from 'mongoose';

const foodListingSchema = new mongoose.Schema(
  {
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    foodType: { type: String, enum: ['Veg', 'Non-Veg'], required: true },
    quantity: { type: Number, required: true, min: 1 },
    preparationTime: { type: Date, required: true },
    expiryTime: { type: Date, required: true, index: true },
    pickupLocation: { type: String, required: true, trim: true },
    contactNumber: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['Available', 'Claimed', 'Collected', 'Archived'],
      default: 'Available',
      index: true
    },
    claimedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    specialInstructions: { type: String, trim: true }
  },
  { timestamps: true }
);

foodListingSchema.index({ status: 1, expiryTime: 1, foodType: 1 });
foodListingSchema.index({ title: 'text', description: 'text', pickupLocation: 'text' });

export default mongoose.model('FoodListing', foodListingSchema);
