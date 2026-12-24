import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import User from '../models/User.js';

export const dashboard = asyncHandler(async (_req, res) => {
  const [products, customers, orders, revenueAgg, recentOrders, lowStock] = await Promise.all([
    Product.countDocuments(), User.countDocuments({ role: 'customer' }), Order.countDocuments(),
    Order.aggregate([{ $match: { status: { $ne: 'Cancelled' } } }, { $group: { _id: null, revenue: { $sum: '$total' } } }]),
    Order.find().sort({ createdAt: -1 }).limit(6).populate('user', 'name email'),
    Product.find({ stock: { $lte: 5 } }).sort({ stock: 1 }).limit(8)
  ]);
  res.json({ stats: { products, customers, orders, revenue: revenueAgg[0]?.revenue || 0 }, recentOrders, lowStock });
});
export const adminProducts = asyncHandler(async (_req, res) => res.json(await Product.find().sort({ createdAt: -1 })));
export const createProduct = asyncHandler(async (req, res) => {
  const body = req.body;
  if (!body.name || !body.description || !body.category || !body.image || !Number.isFinite(Number(body.price))) {
    res.status(400); throw new Error('Name, description, category, image and valid price are required.');
  }
  const slug = (body.slug || body.name).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36);
  const product = await Product.create({ ...body, slug, price: Number(body.price), stock: Number(body.stock || 0) });
  res.status(201).json(product);
});
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!product) { res.status(404); throw new Error('Product not found.'); }
  res.json(product);
});
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) { res.status(404); throw new Error('Product not found.'); }
  res.json({ message: 'Product deleted.' });
});
export const adminOrders = asyncHandler(async (_req, res) => res.json(await Order.find().sort({ createdAt: -1 }).populate('user', 'name email')));
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const allowed = ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  if (!allowed.includes(req.body.status)) { res.status(400); throw new Error('Invalid order status.'); }
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found.'); }
  if (req.body.status === 'Cancelled' && order.status !== 'Cancelled') {
    for (const item of order.items) await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
  }
  order.status = req.body.status; await order.save(); res.json(order);
});
export const customers = asyncHandler(async (_req, res) => res.json(await User.find({ role: 'customer' }).select('name email createdAt').sort({ createdAt: -1 }).limit(100)));
