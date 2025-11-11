const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Route to initiate Shopify OAuth
router.get('/shopify', authController.installApp);

// Shopify OAuth callback
router.get('/shopify/callback', authController.handleCallback);

module.exports = router;
