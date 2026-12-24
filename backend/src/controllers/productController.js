import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';
export const listProducts = asyncHandler(async (req, res) => {
  const { q, category, sort = 'newest', page = 1, limit = 12, deals } = req.query;
  const filter = { published: { $ne: false } };
  if (category && category !== 'All') {
    filter.category = category === 'Home' || category === 'Home & Living'
      ? { $in: ['Home', 'Home & Living'] }
      : category;
  }
  if (q) filter.$text = { $search: q };
  if (deals === 'true') filter.$expr = { $gt: [{ $ifNull: ['$compareAtPrice', 0] }, '$price'] };
  const sortMap = { priceLow: { price: 1 }, priceHigh: { price: -1 }, rating: { rating: -1 }, newest: { createdAt: -1 } };
  const safeLimit = Math.min(40, Math.max(1, Number(limit) || 12));
  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter).sort(sortMap[sort] || sortMap.newest).skip((Math.max(1, Number(page)) - 1) * safeLimit).limit(safeLimit);
  res.json({ products, total, page: Number(page) || 1, pages: Math.ceil(total / safeLimit) });
});
export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, published: { $ne: false } });
  if (!product) { res.status(404); throw new Error('Product not found.'); }
  res.json(product);
});
