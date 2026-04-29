import 'dotenv/config';
import { connectDB } from '../config/db.js';
import ImpactStats from '../models/ImpactStats.js';
import User from '../models/User.js';

const run = async () => {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_PHONE } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required');
  }

  await connectDB();
  let user = await User.findOne({ email: ADMIN_EMAIL }).select('+password');

  if (!user) {
    user = await User.create({
      name: ADMIN_NAME || 'Platform Admin',
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      phone: ADMIN_PHONE || '0000000000',
      role: 'admin'
    });
  } else {
    user.name = ADMIN_NAME || user.name;
    user.password = ADMIN_PASSWORD;
    user.phone = ADMIN_PHONE || user.phone;
    user.role = 'admin';
    await user.save();
  }

  await ImpactStats.findOneAndUpdate({ userId: user._id }, {}, { upsert: true });
  console.log(`Admin ready: ${user.email}`);
  process.exit(0);
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
