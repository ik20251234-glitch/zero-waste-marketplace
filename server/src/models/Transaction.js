import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    foodId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodListing', required: true, index: true },
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    ngoId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: {
      type: String,
      enum: ['Claimed', 'Collected', 'Archived'],
      default: 'Claimed'
    },
    claimedAt: { type: Date, default: Date.now },
    collectedAt: Date
  },
  { timestamps: true }
);

export default mongoose.model('Transaction', transactionSchema);
