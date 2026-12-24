import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { createOrder, myOrders } from '../controllers/orderController.js';
const router = Router();
router.post('/', protect, createOrder);
router.get('/my', protect, myOrders);
export default router;
