import React, { useState } from 'react';
import '../css files/LocationPermission.css';

const LocationPermission = ({ isOpen, onClose, onPermissionGranted, onPermissionDenied }) => {
  const [isRequesting, setIsRequesting] = useState(false);

  const handleAllowLocation = () => {
    setIsRequesting(true);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          };
          onPermissionGranted(location);
          setIsRequesting(false);
          onClose();
        },
        (error) => {
          console.error('Location access denied:', error);
          setIsRequesting(false);
          onClose();
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000
        }
      );
    } else {
      alert('Geolocation is not supported by this browser.');
      setIsRequesting(false);
      onClose();
    }
  };



  if (!isOpen) return null;

  return (
    <div className="location-permission-overlay">
      <div className="location-permission-modal">
        <div className="location-permission-header">
          <h2>📍 Enable Location Access</h2>
        </div>
        
        <div className="location-permission-content">
          <div className="location-icon">🗺️</div>
          <h3>Find restaurants near you</h3>
          <p>
            Allow SmartDine AI to access your location to provide personalized 
            restaurant recommendations and food options in your area.
          </p>
          
          <div className="permission-benefits">
            <div className="benefit-item">
              <span className="benefit-icon">🎯</span>
              <span>Accurate nearby recommendations</span>
            </div>
            <div className="benefit-item">
              <span className="benefit-icon">⚡</span>
              <span>Faster delivery estimates</span>
            </div>
            <div className="benefit-item">
              <span className="benefit-icon">🔒</span>
              <span>Your location stays private</span>
            </div>
          </div>
        </div>
        
        <div className="location-permission-actions">
          <button 
            className="btn-allow-location"
            onClick={handleAllowLocation}
            disabled={isRequesting}
          >
            {isRequesting ? 'Getting Location...' : 'Allow Location'}
          </button>
          <button 
            className="btn-deny-location"
            onClick={() => {
              onPermissionDenied();
              onClose();
            }}
            disabled={isRequesting}
          >
            Not Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default LocationPermission;