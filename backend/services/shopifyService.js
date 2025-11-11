const axios = require('axios');

// Fetch orders from Shopify using GraphQL Admin API
exports.fetchOrders = async (shop, accessToken) => {
  const sixtyDaysAgo = new Date();
  sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
  const dateFilter = sixtyDaysAgo.toISOString();
  
  const query = `
    {
      orders(first: 250, query: "created_at:>='${dateFilter}'") {
        edges {
          node {
            id
            name
            createdAt
            displayFinancialStatus
            displayFulfillmentStatus
            totalPriceSet {
              shopMoney {
                amount
                currencyCode
              }
            }
            lineItems(first: 10) {
              edges {
                node {
                  id
                  title
                  quantity
                  image {
                    url
                  }
                }
              }
            }
          }
        }
      }
    }
  `;
  
  try {
    const response = await axios.post(
      `https://${shop}/admin/api/2024-10/graphql.json`,
      { query },
      {
        headers: {
          'X-Shopify-Access-Token': accessToken,
          'Content-Type': 'application/json'
        }
      }
    );
    
    if (response.data.errors) {
      throw new Error(JSON.stringify(response.data.errors));
    }
    
    // Transform GraphQL response to simpler format
    const orders = response.data.data.orders.edges.map(edge => ({
      id: edge.node.id.split('/').pop(),
      name: edge.node.name,
      created_at: edge.node.createdAt,
      financial_status: edge.node.displayFinancialStatus,
      fulfillment_status: edge.node.displayFulfillmentStatus,
      total_price: edge.node.totalPriceSet.shopMoney.amount,
      currency: edge.node.totalPriceSet.shopMoney.currencyCode,
      line_items: edge.node.lineItems.edges.map(item => ({
        id: item.node.id.split('/').pop(),
        title: item.node.title,
        quantity: item.node.quantity,
        image_url: item.node.image?.url || null
      }))
    }));
    
    return orders;
  } catch (error) {
    console.error('Shopify API Error:', error.response?.data || error.message);
    throw error;
  }
};
