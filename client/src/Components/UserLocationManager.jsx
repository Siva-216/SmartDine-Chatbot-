import React, { useState, useEffect } from 'react';
import { getCurrentPosition } from '../utils/locationService';

const UserLocationManager = ({ userId, onLocationSaved }) => {
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [manualLocation, setManualLocation] = useState({ latitude: '', longitude: '', address: '' });

  useEffect(() => {
    fetchUserLocation();
  }, [userId]);

  const fetchUserLocation = async () => {
    try {
      const response = await fetch(`http://localhost:8080/api/users/${userId}`);
      if (response.ok) {
        const user = await response.json();
        if (user.location) {
          setUserLocation({
            latitude: user.location[1],
            longitude: user.location[0],
            address: user.address,
            updatedAt: user.locationUpdatedAt
          });
        }
      }
    } catch (error) {
      console.error('Error fetching user location:', error);
    }
  };

  const saveCurrentLocation = async () => {
    setLoading(true);
    try {
      const position = await getCurrentPosition();
      await saveUserLocation(position.latitude, position.longitude, 'Current Location');
    } catch (error) {
      alert('Unable to get current location: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const saveManualLocation = async () => {
    if (!manualLocation.latitude || !manualLocation.longitude) {
      alert('Please enter latitude and longitude');
      return;
    }
    
    setLoading(true);
    try {
      await saveUserLocation(
        parseFloat(manualLocation.latitude),
        parseFloat(manualLocation.longitude),
        manualLocation.address || 'Manual Location'
      );
      setManualLocation({ latitude: '', longitude: '', address: '' });
    } catch (error) {
      alert('Failed to save location');
    } finally {
      setLoading(false);
    }
  };

  const saveUserLocation = async (latitude, longitude, address) => {
    const response = await fetch('http://localhost:8080/api/users/location', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, latitude, longitude, address })
    });

    if (response.ok) {
      await fetchUserLocation();
      if (onLocationSaved) onLocationSaved();
    } else {
      throw new Error('Failed to save location');
    }
  };

  const findNearbyRestaurants = async () => {
    if (!userLocation) return;
    
    try {
      const response = await fetch(`http://localhost:8080/api/users/${userId}/nearby-restaurants`);
      if (response.ok) {
        const restaurants = await response.json();
        // Handle restaurants display or pass to parent component
        console.log('Nearby restaurants:', restaurants);
      }
    } catch (error) {
      console.error('Error finding nearby restaurants:', error);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '500px', margin: '0 auto' }}>
      <h3>Your Location</h3>
      
      {userLocation && (
        <div style={{ backgroundColor: '#e8f5e8', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
          <p><strong>Saved Location:</strong></p>
          <p>📍 {userLocation.address}</p>
          <p>Coordinates: {userLocation.latitude.toFixed(6)}, {userLocation.longitude.toFixed(6)}</p>
          <p>Updated: {new Date(userLocation.updatedAt).toLocaleString()}</p>
          <button onClick={findNearbyRestaurants} style={{ marginTop: '10px', padding: '8px 16px', backgroundColor: '#4caf50', color: 'white', border: 'none', borderRadius: '4px' }}>
            Find Nearby Restaurants
          </button>
        </div>
      )}

      <div style={{ marginBottom: '20px' }}>
        <h4>Update Location</h4>
        <button
          onClick={saveCurrentLocation}
          disabled={loading}
          style={{ width: '100%', padding: '12px', marginBottom: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px' }}
        >
          {loading ? 'Getting Location...' : 'Use Current Location'}
        </button>
      </div>

      <div>
        <h4>Manual Location</h4>
        <input
          type="number"
          placeholder="Latitude"
          value={manualLocation.latitude}
          onChange={(e) => setManualLocation({...manualLocation, latitude: e.target.value})}
          style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
        />
        <input
          type="number"
          placeholder="Longitude"
          value={manualLocation.longitude}
          onChange={(e) => setManualLocation({...manualLocation, longitude: e.target.value})}
          style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
        />
        <input
          type="text"
          placeholder="Address (optional)"
          value={manualLocation.address}
          onChange={(e) => setManualLocation({...manualLocation, address: e.target.value})}
          style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
        />
        <button
          onClick={saveManualLocation}
          disabled={loading}
          style={{ width: '100%', padding: '12px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px' }}
        >
          {loading ? 'Saving...' : 'Save Manual Location'}
        </button>
      </div>
    </div>
  );
};

export default UserLocationManager;