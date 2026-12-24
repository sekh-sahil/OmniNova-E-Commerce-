import dotenv from 'dotenv'; dotenv.config();
import mongoose from 'mongoose';
import User from '../models/User.js';
import connectDB from '../config/db.js';
const email = process.env.SEED_ADMIN_EMAIL || 'admin@omninova.local';
const password = process.env.SEED_ADMIN_PASSWORD;
if (!password) throw new Error('SEED_ADMIN_PASSWORD is required to seed the admin account.');
await connectDB();
let user = await User.findOne({ email });
if (!user) user = await User.create({ name: 'OmniNova Admin', email, password, role: 'admin' });
else if (user.role !== 'admin') { user.role = 'admin'; await user.save(); }
console.log(`Admin ready: ${email}.`);
await mongoose.disconnect();
