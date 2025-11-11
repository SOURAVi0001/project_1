import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

function Dashboard() {
      const [stats, setStats] = useState({ total: 0, pending: 0, fulfilled: 0 });
      const [loading, setLoading] = useState(true);
      const [syncing, setSyncing] = useState(false);
      const [searchParams] = useSearchParams();
      const navigate = useNavigate();

      // Get shop from URL or use default
      const shop = searchParams.get('shop') || localStorage.getItem('shop');

      useEffect(() => {
            // Save shop to localStorage for future use
            if (shop) {
                  localStorage.setItem('shop', shop);
            }
            fetchStats();
      }, []);

      const fetchStats = async () => {
            try {
                  const response = await axios.get('http://localhost:3000/api/orders', {
                        withCredentials: true
                  });
                  const orders = response.data.orders;

                  setStats({
                        total: orders.length,
                        pending: orders.filter(o => o.status === 'pending').length,
                        fulfilled: orders.filter(o => o.status === 'fulfilled').length
                  });
                  setLoading(false);
            } 
            catch (error) {
                  console.error('Error fetching stats:', error);
                  setLoading(false);
            }
      };

      const handleSync = async () => {
            if (!shop) {
                  alert('Shop parameter is missing. Please authenticate first.');
                  return;
            }

            setSyncing(true);
            try {
                  // Pass shop explicitly in request body
                  await axios.post('http://localhost:3000/api/sync-orders',
                        { shop: shop },  // Pass shop here
                        { withCredentials: true }
                  );
                  alert('Orders synced successfully!');
                  fetchStats();
            } catch (error) {
                  console.error('Sync error:', error);
                  alert('Failed to sync orders. Make sure you are authenticated.');
            } finally {
                  setSyncing(false);
            }
      };

      if (loading) {
            return <div className="loading">Loading dashboard...</div>;
      }

      return (
            <div className="dashboard">
                  <div className="dashboard-header">
                        <h2>Welcome to Your Dashboard</h2>
                        {shop && <p style={{ fontSize: '0.9em', color: '#666' }}>Store: {shop}</p>}
                        <button onClick={handleSync} disabled={syncing} className="btn-sync">
                              {syncing ? 'Syncing...' : 'Sync Orders'}
                        </button>
                  </div>

                  <div className="stats-grid">
                        <div className="stat-card">
                              <h3>Total Orders</h3>
                              <p className="stat-number">{stats.total}</p>
                        </div>
                        <div className="stat-card">
                              <h3>Pending</h3>
                              <p className="stat-number">{stats.pending}</p>
                        </div>
                        <div className="stat-card">
                              <h3>Fulfilled</h3>
                              <p className="stat-number">{stats.fulfilled}</p>
                        </div>
                  </div>

                  <div className="action-section">
                        <button onClick={() => navigate('/orders')} className="btn-primary">
                              View All Orders →
                        </button>
                  </div>
            </div>
      );
}

export default Dashboard;
