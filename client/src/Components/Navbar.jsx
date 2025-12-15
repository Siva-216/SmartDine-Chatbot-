import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import '../css files/Navbar.css';

const Navbar = ({ currentPage, showOrders, setShowOrders, fetchUserOrders }) => {
  const navigate = useNavigate();
  const { user, logout } = useAppContext();

  const handleOrdersClick = () => {
    if (setShowOrders && fetchUserOrders) {
      setShowOrders(true);
      fetchUserOrders();
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <h2 className="logo">SmartDine AI</h2>
      <div className="nav-buttons">
        <button 
          onClick={() => navigate('/')}
          className={`btn-home ${currentPage === 'home' ? 'active' : ''}`}
        >
          Home
        </button>
        {user && (
          <>
            <button 
              onClick={() => navigate('/chat')}
              className={`btn-chat ${currentPage === 'chat' ? 'active' : ''}`}
            >
              AI Chat
            </button>
            <button
              onClick={handleOrdersClick}
              className="btn-orders"
            >
              Orders
            </button>
          </>
        )}
        {user ? (
          <>
            <div className="profile-div" onClick={() => navigate('/profile')}>
              <span className="profile-icon">👤</span>
            </div>
            <button onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </>
        ) : (
          <>
            <button onClick={() => navigate('/login')} className="btn-login">
              Login
            </button>
            <button onClick={() => navigate('/register')} className="btn-signup">
              Sign Up
            </button>
          </>
        )}
      </div>
    </header>
  );
};

export default Navbar;