// Middleware to verify shop session exists
module.exports = (req, res, next) => {
  const shop = req.cookies.shop;
  const token = req.cookies.shopify_token;
  
  if (!shop || !token) {
    return res.status(401).json({ 
      error: 'Unauthorized',
      message: 'Please authenticate with Shopify first' 
    });
  }
  
  req.shop = shop;
  req.token = token;
  next();
};
