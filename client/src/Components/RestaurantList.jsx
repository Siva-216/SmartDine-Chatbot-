import React from 'react';

const RestaurantList = ({ restaurants, loading, error }) => {
  if (loading) return <div style={{ textAlign: 'center', padding: '20px' }}>Loading restaurants...</div>;
  if (error) return <div style={{ color: 'red', textAlign: 'center', padding: '20px' }}>Error: {error}</div>;
  if (!restaurants || restaurants.length === 0) {
    return <div style={{ textAlign: 'center', padding: '20px' }}>No restaurants found in your area.</div>;
  }

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h3>Restaurants Near You ({restaurants.length} found)</h3>
      {restaurants.map((restaurant) => (
        <div
          key={restaurant.id}
          style={{
            border: '1px solid #ddd',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '16px',
            backgroundColor: '#f9f9f9'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}>
              <h4 style={{ margin: '0 0 8px 0', color: '#333' }}>{restaurant.name}</h4>
              <p style={{ margin: '4px 0', color: '#666' }}>📍 {restaurant.address}</p>
              {restaurant.phone && (
                <p style={{ margin: '4px 0', color: '#666' }}>📞 {restaurant.phone}</p>
              )}
              
              <div style={{ margin: '8px 0' }}>
                {restaurant.cuisines && restaurant.cuisines.length > 0 && (
                  <span style={{ 
                    backgroundColor: '#e3f2fd', 
                    padding: '2px 8px', 
                    borderRadius: '12px', 
                    fontSize: '12px',
                    marginRight: '8px'
                  }}>
                    {restaurant.cuisines.join(', ')}
                  </span>
                )}
                {restaurant.priceRange && (
                  <span style={{ 
                    backgroundColor: '#f3e5f5', 
                    padding: '2px 8px', 
                    borderRadius: '12px', 
                    fontSize: '12px',
                    marginRight: '8px'
                  }}>
                    {restaurant.priceRange}
                  </span>
                )}
                {restaurant.rating && (
                  <span style={{ 
                    backgroundColor: '#fff3e0', 
                    padding: '2px 8px', 
                    borderRadius: '12px', 
                    fontSize: '12px'
                  }}>
                    ⭐ {restaurant.rating.toFixed(1)}
                  </span>
                )}
              </div>

              {restaurant.specialty && (
                <p style={{ margin: '4px 0', fontStyle: 'italic', color: '#555' }}>
                  Specialty: {restaurant.specialty}
                </p>
              )}

              {restaurant.popularDishes && restaurant.popularDishes.length > 0 && (
                <p style={{ margin: '4px 0', color: '#555' }}>
                  Popular: {restaurant.popularDishes.join(', ')}
                </p>
              )}
            </div>

            <div style={{ textAlign: 'right', marginLeft: '16px' }}>
              {restaurant.distance && (
                <div style={{ 
                  backgroundColor: '#4caf50', 
                  color: 'white', 
                  padding: '4px 8px', 
                  borderRadius: '4px',
                  fontSize: '12px',
                  marginBottom: '8px'
                }}>
                  {restaurant.distance.toFixed(1)} km
                </div>
              )}
              {restaurant.isOpen !== undefined && (
                <div style={{ 
                  backgroundColor: restaurant.isOpen ? '#4caf50' : '#f44336', 
                  color: 'white', 
                  padding: '4px 8px', 
                  borderRadius: '4px',
                  fontSize: '12px'
                }}>
                  {restaurant.isOpen ? 'Open' : 'Closed'}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default RestaurantList;