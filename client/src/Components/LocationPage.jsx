import React, { useState } from 'react';
import LocationSearch from './LocationSearch';
import RestaurantList from './RestaurantList';
import { searchNearbyRestaurants } from '../utils/locationService';

const LocationPage = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLocationSearch = async (locationRequest) => {
    setLoading(true);
    setError(null);
    
    try {
      const results = await searchNearbyRestaurants(locationRequest);
      setRestaurants(results);
    } catch (err) {
      setError(err.message || 'Failed to search restaurants');
      setRestaurants([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      <div style={{ 
        backgroundColor: '#fff', 
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        marginBottom: '20px'
      }}>
        <LocationSearch 
          onLocationSearch={handleLocationSearch}
          loading={loading}
        />
      </div>
      
      <RestaurantList 
        restaurants={restaurants}
        loading={loading}
        error={error}
      />
    </div>
  );
};

export default LocationPage;