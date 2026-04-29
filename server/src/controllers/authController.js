import ImpactStats from '../models/ImpactStats.js';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { signToken } from '../utils/token.js';

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  organizationName: user.organizationName,
  createdAt: user.createdAt
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role, organizationName } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({ message: 'Email already registered' });
  }

  if (role === 'ngo' && !organizationName) {
    return res.status(422).json({ message: 'Organization name is required for NGO users' });
  }

  const user = await User.create({ name, email, password, phone, role, organizationName });
  await ImpactStats.create({ userId: user._id });

  res.status(201).json({
    token: signToken(user),
    user: publicUser(user)
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  res.json({
    token: signToken(user),
    user: publicUser(user)
  });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});
