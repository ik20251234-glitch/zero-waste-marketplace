import mongoose from 'mongoose';

const impactStatsSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    totalMealsDonated: { type: Number, default: 0 },
    totalDonations: { type: Number, default: 0 },
    totalCollected: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.model('ImpactStats', impactStatsSchema);
