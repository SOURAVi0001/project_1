const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const verifyShop = require('../middleware/verifyShop');

// Get all orders (with optional shop verification)
router.get('/orders', orderController.getAllOrders);

// Get single order details
router.get('/orders/:orderId', orderController.getOrderDetails);

// Sync orders from Shopify (requires shop session)
router.post('/sync-orders', orderController.syncOrders);

module.exports = router;
