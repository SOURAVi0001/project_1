const crypto = require('crypto');
const axios = require('axios');
require('dotenv').config();

const API_KEY = process.env.SHOPIFY_API_KEY;
const API_SECRET = process.env.SHOPIFY_API_SECRET;
const SCOPES = process.env.SHOPIFY_SCOPES;
const HOST = process.env.HOST;

// Generate random nonce for security
const generateNonce = () => {
  return crypto.randomBytes(16).toString('hex');
};

// Verify HMAC from Shopify callback
const verifyHmac = (query) => {
  const { hmac, ...params } = query;
  const message = Object.keys(params)
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join('&');
  
  const generatedHash = crypto
    .createHmac('sha256', API_SECRET)
    .update(message)
    .digest('hex');
  
  return generatedHash === hmac;
};

// Install app - redirect to Shopify OAuth
exports.installApp = (req, res) => {
  const shop = req.query.shop;
  
  if (!shop) {
    return res.status(400).json({ error: 'Missing shop parameter' });
  }
  
  const nonce = generateNonce();
  const redirectUri = `${HOST}/auth/shopify/callback`;
  const installUrl = `https://${shop}/admin/oauth/authorize?client_id=${API_KEY}&scope=${SCOPES}&redirect_uri=${redirectUri}&state=${nonce}`;
  
  // Store nonce in session/cookie for verification later
  res.cookie('nonce', nonce, { httpOnly: true });
  res.redirect(installUrl);
};

// Handle OAuth callback from Shopify
exports.handleCallback = async (req, res) => {
  const { shop, code, state, hmac } = req.query;
  const storedNonce = req.cookies.nonce;
  
  // Verify nonce
  if (state !== storedNonce) {
    return res.status(403).json({ error: 'Invalid nonce' });
  }
  
  // Verify HMAC
  if (!verifyHmac(req.query)) {
    return res.status(403).json({ error: 'HMAC validation failed' });
  }
  
  try {
    // Exchange code for access token
    const tokenResponse = await axios.post(`https://${shop}/admin/oauth/access_token`, {
      client_id: API_KEY,
      client_secret: API_SECRET,
      code: code
    });
    
    const accessToken = tokenResponse.data.access_token;
    
    // Store access token securely (in production, use database)
    // For now, we'll store in cookie
    res.cookie('shopify_token', accessToken, { httpOnly: true, secure: false });
    res.cookie('shop', shop, { httpOnly: true });
    
    // Redirect to frontend dashboard
    res.redirect('http://localhost:5173/dashboard');
    
  } catch (error) {
    console.error('Error during OAuth:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to complete authentication' });
  }
};
