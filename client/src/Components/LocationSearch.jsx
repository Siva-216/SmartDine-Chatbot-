import React, { useState } from 'react';

const LocationSearch = ({ onLocationSearch, loading }) => {
  const [useCurrentLocation, setUseCurrentLocation] = useState(true);
  const [manualLocation, setManualLocation] = useState({ latitude: '', longitude: '' });
  const [filters, setFilters] = useState({
    radiusKm: 20,
    cuisine: '',
    priceRange: '',
    minRating: '',
    isOpen: null
  });

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        onLocationSearch({ latitude, longitude, ...filters });
      },
      (error) => {
        console.error('Error getting location:', error);
        alert('Unable to get your location. Please enter manually.');
        setUseCurrentLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  };

  const handleManualSearch = () => {
    if (!manualLocation.latitude || !manualLocation.longitude) {
      alert('Please enter both latitude and longitude.');
      return;
    }
    onLocationSearch({
      latitude: parseFloat(manualLocation.latitude),
      longitude: parseFloat(manualLocation.longitude),
      ...filters
    });
  };

  return (
    <div style={{ padding: '20px', maxWidth: '500px', margin: '0 auto' }}>
      <h2>Find Restaurants Near You</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <label>
          <input
            type="radio"
            checked={useCurrentLocation}
            onChange={() => setUseCurrentLocation(true)}
          />
          Use my current location
        </label>
        <br />
        <label>
          <input
            type="radio"
            checked={!useCurrentLocation}
            onChange={() => setUseCurrentLocation(false)}
          />
          Enter location manually
        </label>
      </div>

      {!useCurrentLocation && (
        <div style={{ marginBottom: '20px' }}>
          <input
            type="number"
            placeholder="Latitude"
            value={manualLocation.latitude}
            onChange={(e) => setManualLocation({...manualLocation, latitude: e.target.value})}
            style={{ width: '48%', marginRight: '4%', padding: '8px' }}
          />
          <input
            type="number"
            placeholder="Longitude"
            value={manualLocation.longitude}
            onChange={(e) => setManualLocation({...manualLocation, longitude: e.target.value})}
            style={{ width: '48%', padding: '8px' }}
          />
        </div>
      )}

      <div style={{ marginBottom: '20px' }}>
        <label>Radius (km): </label>
        <input
          type="number"
          value={filters.radiusKm}
          onChange={(e) => setFilters({...filters, radiusKm: parseInt(e.target.value)})}
          style={{ width: '80px', padding: '4px' }}
        />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <select
          value={filters.cuisine}
          onChange={(e) => setFilters({...filters, cuisine: e.target.value})}
          style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
        >
          <option value="">Any Cuisine</option>
          <option value="Italian">Italian</option>
          <option value="Chinese">Chinese</option>
          <option value="Indian">Indian</option>
          <option value="Mexican">Mexican</option>
        </select>

        <select
          value={filters.priceRange}
          onChange={(e) => setFilters({...filters, priceRange: e.target.value})}
          style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
        >
          <option value="">Any Price Range</option>
          <option value="₹">₹ - Budget</option>
          <option value="₹₹">₹₹ - Moderate</option>
          <option value="₹₹₹">₹₹₹ - Expensive</option>
        </select>

        <input
          type="number"
          placeholder="Minimum Rating (1-5)"
          value={filters.minRating}
          onChange={(e) => setFilters({...filters, minRating: e.target.value ? parseFloat(e.target.value) : ''})}
          style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
          min="1" max="5" step="0.1"
        />

        <label>
          <input
            type="checkbox"
            checked={filters.isOpen === true}
            onChange={(e) => setFilters({...filters, isOpen: e.target.checked ? true : null})}
          />
          Only show open restaurants
        </label>
      </div>

      <button
        onClick={useCurrentLocation ? getCurrentLocation : handleManualSearch}
        disabled={loading}
        style={{
          width: '100%',
          padding: '12px',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: loading ? 'not-allowed' : 'pointer'
        }}
      >
        {loading ? 'Searching...' : 'Find Restaurants'}
      </button>
    </div>
  );
};

export default LocationSearch;