import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [isLocationPermissionGranted, setIsLocationPermissionGranted] = useState(false);
  const [showLocationPermission, setShowLocationPermission] = useState(false);

  useEffect(() => {
    // Load user data from localStorage
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    if (userData.id) {
      setUser(userData);
    }

    // Load location permission status
    const locationPermission = localStorage.getItem('locationPermissionGranted');
    if (locationPermission === 'true') {
      setIsLocationPermissionGranted(true);
      
      // Load saved location
      const savedLocation = JSON.parse(localStorage.getItem('userLocation') || '{}');
      if (savedLocation.latitude && savedLocation.longitude) {
        setUserLocation(savedLocation);
      }
    } else if (userData.id && locationPermission !== 'denied') {
      // Only show location permission if user is logged in and hasn't granted or denied permission
      setShowLocationPermission(true);
    }
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    
    // Check if location permission is needed
    const locationPermission = localStorage.getItem('locationPermissionGranted');
    if (!isLocationPermissionGranted && locationPermission !== 'true' && locationPermission !== 'denied') {
      setShowLocationPermission(true);
    }
  };

  const logout = () => {
    setUser(null);
    setUserLocation(null);
    setIsLocationPermissionGranted(false);
    setShowLocationPermission(false);
    localStorage.removeItem('user');
    localStorage.removeItem('locationPermissionGranted');
    localStorage.removeItem('userLocation');
  };

  const grantLocationPermission = (location) => {
    setUserLocation(location);
    setIsLocationPermissionGranted(true);
    setShowLocationPermission(false);
    localStorage.setItem('locationPermissionGranted', 'true');
    localStorage.setItem('userLocation', JSON.stringify(location));
  };

  const denyLocationPermission = () => {
    setShowLocationPermission(false);
    localStorage.setItem('locationPermissionGranted', 'denied');
  };

  const value = {
    user,
    userLocation,
    setUserLocation,
    isLocationPermissionGranted,
    showLocationPermission,
    setShowLocationPermission,
    login,
    logout,
    grantLocationPermission,
    denyLocationPermission
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};