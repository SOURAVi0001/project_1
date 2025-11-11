-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    shop VARCHAR(255) NOT NULL,
    order_id VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create fulfilment_items table
CREATE TABLE IF NOT EXISTS fulfilment_items (
    id SERIAL PRIMARY KEY,
    return_id VARCHAR(255),
    line_item_id VARCHAR(255),
    qty INTEGER,
    reason TEXT,
    image_url TEXT,
    order_id VARCHAR(255) REFERENCES orders(order_id) ON DELETE CASCADE
);

-- Create images table
CREATE TABLE IF NOT EXISTS images (
    id SERIAL PRIMARY KEY,
    image_url TEXT NOT NULL,
    return_item_id VARCHAR(255)
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_orders_shop ON orders(shop);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
