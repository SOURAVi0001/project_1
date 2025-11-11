import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import OrderList from './components/OrderList';
import OrderDetail from './components/OrderDetail';

function App() {
  return (
    <Router>
      <div className="app-container">
        <header className="app-header">
          <h1> Shopify Order Dashboard</h1>
          <p>View and manage your last 60 days of orders</p>
        </header>
        
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/orders" element={<OrderList />} />
          <Route path="/orders/:orderId" element={<OrderDetail />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
