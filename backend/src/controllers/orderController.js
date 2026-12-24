import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress } = req.body;
  if (!Array.isArray(items) || !items.length) { res.status(400); throw new Error('Your cart is empty.'); }
  if (!shippingAddress?.fullName || !shippingAddress?.line1 || !shippingAddress?.city || !shippingAddress?.phone) {
    res.status(400); throw new Error('Please provide complete shipping details.');
  }
  const session = await mongoose.startSession();
  let created;
  try {
    await session.withTransaction(async () => {
      let subtotal = 0; const normalized = [];
      for (const item of items) {
        const product = await Product.findById(item.productId).session(session);
        const qty = Math.floor(Number(item.quantity));
        if (!product || !Number.isFinite(qty) || qty < 1) throw new Error('Invalid cart item.');
        if (product.stock < qty) throw new Error(`${product.name} does not have enough stock.`);
        product.stock -= qty; await product.save({ session });
        subtotal += product.price * qty;
        normalized.push({ product: product._id, name: product.name, image: product.image, price: product.price, quantity: qty });
      }
      const shipping = subtotal >= 100 ? 0 : 7.99;
      [created] = await Order.create([{ user: req.user._id, items: normalized, shippingAddress, subtotal, shipping, total: subtotal + shipping, paymentMethod: 'COD' }], { session });
    });
  } finally { await session.endSession(); }
  res.status(201).json(created);
});
export const myOrders = asyncHandler(async (req, res) => res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 })));
