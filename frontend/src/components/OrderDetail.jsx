import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

function OrderDetail() {
  const { orderId } = useParams();
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  useEffect(() => {
    fetchOrderDetail();
  }, [orderId]);
  
  const fetchOrderDetail = async () => {
    try {
      const response = await axios.get(`http://localhost:3000/api/orders/${orderId}`);
      setOrderData(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching order detail:', error);
      setLoading(false);
    }
  };
  
  if (loading) {
    return <div className="loading">Loading order details...</div>;
  }
  
  if (!orderData) {
    return <div className="error">Order not found</div>;
  }
  
  const { order, items } = orderData;
  
  return (
    <div className="order-detail">
      <div className="detail-header">
        <h2>Order Details</h2>
        <button onClick={() => navigate('/orders')} className="btn-back">
          ← Back to Orders
        </button>
      </div>
      
      <div className="detail-card">
        <h3>Order Information</h3>
        <div className="info-grid">
          <div className="info-item">
            <strong>Order ID:</strong>
            <span>{order.order_id}</span>
          </div>
          <div className="info-item">
            <strong>Shop:</strong>
            <span>{order.shop}</span>
          </div>
          <div className="info-item">
            <strong>Status:</strong>
            <span className={`status-badge status-${order.status}`}>
              {order.status || 'N/A'}
            </span>
          </div>
          <div className="info-item">
            <strong>Created:</strong>
            <span>{new Date(order.created_at).toLocaleString()}</span>
          </div>
        </div>
      </div>
      
      {items && items.length > 0 && (
        <div className="detail-card">
          <h3>Fulfilment Items</h3>
          <table className="items-table">
            <thead>
              <tr>
                <th>Line Item ID</th>
                <th>Quantity</th>
                <th>Reason</th>
                <th>Image</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={index}>
                  <td>{item.line_item_id || 'N/A'}</td>
                  <td>{item.qty || 0}</td>
                  <td>{item.reason || 'N/A'}</td>
                  <td>
                    {item.image_url ? (
                      <img src={item.image_url} alt="Item" className="item-image" />
                    ) : (
                      'No image'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default OrderDetail;
