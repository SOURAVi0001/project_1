# Shopify Order Dashboard App

A full-stack Shopify application that allows merchants to view and manage their last 60 days of orders through a clean, intuitive dashboard interface.

## Overview

This app integrates with Shopify's GraphQL Admin API to fetch order data, stores it in a PostgreSQL database, and displays it through a React-based frontend. It handles Shopify OAuth authentication following official Shopify standards.

## Tech Stack

### Backend
- Node.js with Express.js
- PostgreSQL (Database)
- Axios (HTTP client)
- Shopify GraphQL Admin API

### Frontend
- React 18
- React Router (Routing)
- Vite (Build tool)
- Axios (API calls)

## Features

- ✅ Shopify OAuth authentication
- ✅ Fetch orders from last 60 days
- ✅ Store orders in PostgreSQL
- ✅ Dashboard with order statistics
- ✅ View all orders in a table
- ✅ View detailed order information
- ✅ Sync orders from Shopify on demand
- ✅ Responsive design

## Project Structure

shopify-order-dashboard/├── backend/              # Node.js backend│   ├── config/          # Database configuration│   ├── controllers/     # Route handlers│   ├── models/          # Database schema│   ├── routes/          # API routes│   ├── services/        # Shopify API service│   ├── middleware/      # Custom middleware│   └── server.js        # Entry point├── frontend/            # React frontend│   ├── src/│   │   ├── components/  # React components│   │   ├── App.jsx      # Root component│   │   └── styles.css   # Styles│   └── vite.config.js   # Vite config└── README.md

## Prerequisites

Before you begin, ensure you have:

- Node.js (v16 or higher) installed
- PostgreSQL (v12 or higher) installed and running
- A Shopify Partner account
- A Shopify development store

## Setup Instructions

### Step 1: Create Shopify App

1. Go to [Shopify Partners](https://partners.shopify.com/)
2. Navigate to Apps → Create App → Create app manually
3. Fill in app name (e.g., "Order Dashboard")
4. Under "App Setup", note down:
   - API Key
   - API Secret
5. Set "App URL" to: `http://localhost:3000`
6. Set "Allowed redirection URL(s)" to: `http://localhost:3000/auth/shopify/callback`
7. Under "API access scopes", select:
   - `read_orders`
   - `read_products`

### Step 2: Setup Database

1. Open PostgreSQL terminal or pgAdmin
2. Create a new database:
CREATE DATABASE shopify_orders;

3. Connect to the database and run the schema:
psql -U postgres -d shopify_orders -f backend/models/db.sql

Or manually copy the SQL from `backend/models/db.sql` and execute it.

### Step 3: Clone and Setup Backend

1. Create project folder and navigate to it:
mkdir shopify-order-dashboardcd shopify-order-dashboard

2. Create backend folder structure:
mkdir -p backend/config backend/controllers backend/models backend/routes backend/services backend/middleware

3. Copy all backend files to their respective folders (as provided above)

4. Navigate to backend and install dependencies:
cd backendnpm install

5. Create `.env` file in backend folder:
SHOPIFY_API_KEY=your_api_key_from_step1SHOPIFY_API_SECRET=your_api_secret_from_step1SHOPIFY_SCOPES=read_orders,read_productsHOST=http://localhost:3000
DB_USER=postgresDB_HOST=localhostDB_NAME=shopify_ordersDB_PASSWORD=your_postgres_passwordDB_PORT=5432
PORT=3000

Replace `your_api_key_from_step1`, `your_api_secret_from_step1`, and `your_postgres_password` with actual values.

### Step 4: Setup Frontend

1. Navigate back to root and create frontend folder:

Replace `your_api_key_from_step1`, `your_api_secret_from_step1`, and `your_postgres_password` with actual values.

### Step 4: Setup Frontend

1. Navigate back to root and create frontend folder:
cd ..mkdir -p frontend/src/components frontend/public

2. Copy all frontend files to their respective folders (as provided above)

3. Navigate to frontend and install dependencies:
cd frontendnpm install

## Running the Application

### Terminal 1 - Start Backend Server

cd backend npm start

You should see:
Server is running on port 3000 Visit http://localhost:3000 Connected to PostgreSQL database

### Terminal 2 - Start Frontend Dev Server

cd frontend npm run dev

You should see:
VITE v5.0.8  ready in 500 ms
➜  Local:   http://localhost:5173/ ➜  Network: use –host to expose


## How to Use the App

### 1. Install App on Shopify Store

1. Open your browser and go to:
http://localhost:3000/auth/shopify?shop=your-store-name.myshopify.com

Replace `your-store-name` with your actual Shopify store name.

2. You'll be redirected to Shopify to authorize the app
3. Click "Install" to grant permissions
4. You'll be redirected back to the dashboard at `http://localhost:5173/dashboard`

### 2. Sync Orders

1. On the dashboard, click the "Sync Orders" button
2. The app will fetch orders from the last 60 days from your Shopify store
3. Orders will be saved to the PostgreSQL database
4. Dashboard statistics will update automatically

### 3. View Orders

1. Click "View All Orders" button on the dashboard
2. You'll see a table with all orders
3. Click "View Details" on any order to see full information

## API Endpoints

### Authentication
- `GET /auth/shopify` - Initiate Shopify OAuth
- `GET /auth/shopify/callback` - OAuth callback handler

### Orders
- `GET /api/orders` - Get all orders from database
- `GET /api/orders/:orderId` - Get specific order details
- `POST /api/sync-orders` - Sync orders from Shopify API

## Database Schema

### orders table
- `id` (SERIAL PRIMARY KEY)
- `shop` (VARCHAR) - Store domain
- `order_id` (VARCHAR UNIQUE) - Shopify order ID
- `status` (VARCHAR) - Order status
- `created_at` (TIMESTAMP) - Order creation date

### fulfilment_items table
- `id` (SERIAL PRIMARY KEY)
- `return_id` (VARCHAR)
- `line_item_id` (VARCHAR)
- `qty` (INTEGER)
- `reason` (TEXT)
- `image_url` (TEXT)
- `order_id` (VARCHAR FK) - References orders

### images table
- `id` (SERIAL PRIMARY KEY)
- `image_url` (TEXT)
- `return_item_id` (VARCHAR)

## Troubleshooting

### Database Connection Error
- Ensure PostgreSQL is running
- Verify credentials in `.env` file
- Check if database exists: `psql -U postgres -l`

### Shopify API Error
- Verify API credentials in `.env`
- Check if scopes are correct in Shopify Partner Dashboard
- Ensure redirect URLs match exactly

### Frontend Not Loading
- Check if backend is running on port 3000
- Verify CORS settings in `server.js`
- Clear browser cache

### Orders Not Syncing
- Ensure you're authenticated (install app first)
- Check if your store has orders in last 60 days
- Look at browser console and server logs for errors

## Internal Working (For Viva/Interview)

### Authentication Flow
1. User visits `/auth/shopify?shop=store.myshopify.com`
2. Server generates nonce and redirects to Shopify OAuth
3. User authorizes app on Shopify
4. Shopify redirects to `/auth/shopify/callback` with code
5. Server exchanges code for access token
6. Token stored in httpOnly cookie
7. User redirected to frontend dashboard

### Order Sync Process
1. Frontend calls `POST /api/sync-orders`
2. Backend retrieves shop and token from cookies
3. Calls Shopify GraphQL API with query for last 60 days
4. Transforms GraphQL response to simpler format
5. Inserts orders into PostgreSQL (ignores duplicates)
6. Returns success response with count

### Data Flow
Shopify Store → GraphQL API → Backend Service → PostgreSQL ↓ Frontend ← REST API ← Backend

## Deployment (Production)

For production deployment:

1. Use environment variables for all secrets
2. Enable HTTPS
3. Store access tokens in database (not cookies)
4. Implement proper session management
5. Add error logging (Winston, Sentry)
6. Use connection pooling for database
7. Implement rate limiting
8. Add authentication middleware to all routes
9. Deploy backend on Heroku/AWS/DigitalOcean
10. Deploy frontend on Vercel/Netlify

## License

MIT

## Author

Sourav - Full-Stack Intern Applicant

## Contact

For questions, reach out at souravpandr@gmail.com
