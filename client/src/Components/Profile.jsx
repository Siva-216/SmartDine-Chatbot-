import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import Navbar from './Navbar';
import '../css files/Profile.css';

const Profile = () => {
  const { user } = useAppContext();
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    location: ''
  });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        location: user.location || ''
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = () => {
    // Here you would typically save to backend
    console.log('Saving profile data:', profileData);
    setIsEditing(false);
    // Show success message
    alert('Profile updated successfully!');
  };

  const handleCancel = () => {
    // Reset to original user data
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        location: user.location || ''
      });
    }
    setIsEditing(false);
  };

  return (
    <div className="profile-page">
      <Navbar currentPage="profile" />
      
      <div className="profile-container">
        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-avatar">
              <span className="avatar-icon">👤</span>
            </div>
            <h2 className="profile-title">My Profile</h2>
          </div>

          <div className="profile-form">
            <div className="form-group">
              <label className="form-label">Name</label>
              {isEditing ? (
                <input
                  type="text"
                  name="name"
                  value={profileData.name}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Enter your name"
                />
              ) : (
                <div className="form-display">{profileData.name || 'Not provided'}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              {isEditing ? (
                <input
                  type="email"
                  name="email"
                  value={profileData.email}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Enter your email"
                />
              ) : (
                <div className="form-display">{profileData.email || 'Not provided'}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              {isEditing ? (
                <input
                  type="tel"
                  name="phone"
                  value={profileData.phone}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Enter your phone number"
                />
              ) : (
                <div className="form-display">{profileData.phone || 'Not provided'}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Location</label>
              {isEditing ? (
                <input
                  type="text"
                  name="location"
                  value={profileData.location}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Enter your location"
                />
              ) : (
                <div className="form-display">{profileData.location || 'Not provided'}</div>
              )}
            </div>

            <div className="form-actions">
              {isEditing ? (
                <>
                  <button onClick={handleSave} className="btn-save">
                    Save Changes
                  </button>
                  <button onClick={handleCancel} className="btn-cancel">
                    Cancel
                  </button>
                </>
              ) : (
                <button onClick={() => setIsEditing(true)} className="btn-edit">
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;