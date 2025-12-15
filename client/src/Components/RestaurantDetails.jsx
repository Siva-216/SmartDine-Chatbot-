import React, { useState, useMemo } from 'react';

const RestaurantDetails = ({ restaurant, foods = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredFoods = useMemo(() => {
    if (!searchTerm.trim()) return foods;
    return foods.filter(food => 
      food.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [foods, searchTerm]);

  if (!restaurant) {
    return <div style={{ textAlign: 'center', padding: '20px' }}>Restaurant not found</div>;
  }

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      {/* Restaurant Header */}
      <div style={{
        backgroundColor: '#f9f9f9',
        padding: '20px',
        borderRadius: '12px',
        marginBottom: '20px',
        border: '1px solid #ddd'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ margin: '0 0 12px 0', color: '#333', fontSize: '28px' }}>
              {restaurant.name}
            </h1>
            
            <div style={{ display: 'flex', gap: '12px', marginBottom: '12px', flexWrap: 'wrap' }}>
              {restaurant.rating && (
                <span style={{
                  backgroundColor: '#fff3e0',
                  padding: '6px 12px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  ⭐ {restaurant.rating.toFixed(1)}
                </span>
              )}
              
              {restaurant.distance && (
                <span style={{
                  backgroundColor: '#e3f2fd',
                  padding: '6px 12px',
                  borderRadius: '20px',
                  fontSize: '14px'
                }}>
                  📍 {restaurant.distance.toFixed(1)} km
                </span>
              )}
              
              <span style={{
                backgroundColor: restaurant.isOpen ? '#e8f5e8' : '#ffebee',
                color: restaurant.isOpen ? '#2e7d32' : '#c62828',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '14px',
                fontWeight: 'bold'
              }}>
                {restaurant.isOpen ? 'Open' : 'Closed'}
              </span>
            </div>

            {restaurant.cuisines && restaurant.cuisines.length > 0 && (
              <div style={{ marginBottom: '12px' }}>
                <strong>Cuisine: </strong>
                {restaurant.cuisines.map((cuisine, index) => (
                  <span key={index} style={{
                    backgroundColor: '#f3e5f5',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    marginRight: '6px'
                  }}>
                    {cuisine}
                  </span>
                ))}
              </div>
            )}

            {restaurant.address && (
              <p style={{ margin: '4px 0', color: '#666' }}>📍 {restaurant.address}</p>
            )}
          </div>
        </div>
      </div>

      {/* Food Items */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ margin: 0, color: '#333' }}>Menu Items</h2>
          {foods.length > 0 && (
            <input
              type="text"
              placeholder="Search menu items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                padding: '8px 12px',
                border: '1px solid #ddd',
                borderRadius: '20px',
                fontSize: '14px',
                width: '200px',
                outline: 'none'
              }}
            />
          )}
        </div>
        {foods.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            No menu items available
          </div>
        ) : filteredFoods.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            {searchTerm ? `No menu items found for "${searchTerm}"` : 'No menu items available'}
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {filteredFoods.map((food, index) => (
              <div key={index} style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '16px',
                backgroundColor: '#fff',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <h4 style={{ margin: '0 0 4px 0', color: '#333' }}>{food.name}</h4>
                  {food.description && (
                    <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>{food.description}</p>
                  )}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: '#2e7d32',
                    marginBottom: '4px'
                  }}>
                    ₹{food.price}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Order/Visit Button */}
      <div style={{ textAlign: 'center', marginTop: '30px' }}>
        <button style={{
          backgroundColor: '#4caf50',
          color: 'white',
          border: 'none',
          padding: '12px 30px',
          borderRadius: '25px',
          fontSize: '16px',
          fontWeight: 'bold',
          cursor: 'pointer',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}
        onMouseOver={(e) => e.target.style.backgroundColor = '#45a049'}
        onMouseOut={(e) => e.target.style.backgroundColor = '#4caf50'}
        >
          Order / Visit
        </button>
      </div>
    </div>
  );
};

export default RestaurantDetails;