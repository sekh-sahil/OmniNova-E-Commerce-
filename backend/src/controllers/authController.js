import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import { signToken } from '../utils/token.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name?.trim() || !email || !password) { res.status(400); throw new Error('Name, email and password are required.'); }
  if (password.length < 8) { res.status(400); throw new Error('Password must contain at least 8 characters.'); }
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) { res.status(409); throw new Error('An account with this email already exists.'); }
  const user = await User.create({ name, email, password });
  res.status(201).json({ token: signToken(user._id), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
});
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password || ''))) { res.status(401); throw new Error('Email or password is incorrect.'); }
  res.json({ token: signToken(user._id), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
});
export const me = asyncHandler(async (req, res) => res.json({ user: req.user }));
