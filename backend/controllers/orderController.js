const pool = require('../config/database');
const shopifyService = require('../services/shopifyService');

// Get all orders from database
exports.getAllOrders = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM orders ORDER BY created_at DESC'
    );
    
    res.json({
      success: true,
      count: result.rows.length,
      orders: result.rows
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

// Get specific order with details
exports.getOrderDetails = async (req, res) => {
  const { orderId } = req.params;
  
  try {
    // Get order info
    const orderResult = await pool.query(
      'SELECT * FROM orders WHERE order_id = $1',
      [orderId]
    );
    
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    // Get fulfilment items
    const itemsResult = await pool.query(
      'SELECT * FROM fulfilment_items WHERE order_id = $1',
      [orderId]
    );
    
    res.json({
      success: true,
      order: orderResult.rows[0],
      items: itemsResult.rows
    });
  } catch (error) {
    console.error('Error fetching order details:', error);
    res.status(500).json({ error: 'Failed to fetch order details' });
  }
};

// Sync orders from Shopify API
exports.syncOrders = async (req, res) => {
  const shop = req.cookies.shop;
  const token = req.cookies.shopify_token;
  
  if (!shop || !token) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  try {
    // Fetch orders from Shopify (last 60 days)
    const orders = await shopifyService.fetchOrders(shop, token);
    
    // Insert orders into database
    let insertedCount = 0;
    for (const order of orders) {
      try {
        await pool.query(
          'INSERT INTO orders (shop, order_id, status, created_at) VALUES ($1, $2, $3, $4) ON CONFLICT (order_id) DO NOTHING',
          [shop, order.id, order.financial_status, order.created_at]
        );
        insertedCount++;
      } catch (err) {
        console.log(`Order ${order.id} already exists or error:`, err.message);
      }
    }
    
    res.json({
      success: true,
      message: `Synced ${insertedCount} orders`,
      total: orders.length
    });
  } catch (error) {
    console.error('Error syncing orders:', error.message);
    res.status(500).json({ error: 'Failed to sync orders' });
  }
};
