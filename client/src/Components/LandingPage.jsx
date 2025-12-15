import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentPosition } from '../utils/locationService';
import { useAppContext } from '../context/AppContext';
import '../css files/LandingPage.css';
import heroImage from '../Images/ordinary-human-job-performed-by-robot.jpg';
import restaurantImage from '../Images/istockphoto-1829241109-612x612.jpg';
import LocationPermission from './LocationPermission';
import Navbar from './Navbar';

const LandingPage = () => {
  const navigate = useNavigate();
  const { user, userLocation, setUserLocation, showLocationPermission, setShowLocationPermission, logout, grantLocationPermission, denyLocationPermission } = useAppContext();
  const [showChatPopup, setShowChatPopup] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [nearbyRestaurants, setNearbyRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [restaurantFoods, setRestaurantFoods] = useState([]);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [warningRestaurant, setWarningRestaurant] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [showOrders, setShowOrders] = useState(false);
  const [userOrders, setUserOrders] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [restaurantSearchQuery, setRestaurantSearchQuery] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const enableLocation = urlParams.get('enableLocation');
    
    if (user?.id && enableLocation === 'true') {
      requestUserLocation(user.id);
      // Remove the parameter from URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    
    // Load nearby restaurants on component mount
    loadNearbyRestaurants();
  }, [user]);

  const requestUserLocation = async (userId) => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };

        setUserLocation(location);
        localStorage.setItem('userLocation', JSON.stringify(location));

        await fetch(`http://localhost:8080/api/users/${userId}/location`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'Point',
            coordinates: [location.longitude, location.latitude]
          })
        });
        
        // Load restaurants after location is set
        loadNearbyRestaurants();
      },
      () => {}, // Silent fail on deny
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  };

  const handleLogout = () => {
    logout();
  };

  const handleLocationPermissionGranted = async (location) => {
    grantLocationPermission(location);
    
    if (user?.id) {
      await fetch(`http://localhost:8080/api/users/${user.id}/location`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'Point',
          coordinates: [location.longitude, location.latitude]
        })
      });
    }
    
    // Load restaurants after location permission is granted
    loadNearbyRestaurants();
  };

  const handleLocationPermissionClose = () => {
    setShowLocationPermission(false);
  };

  const handleCategoryClick = (category) => {
    navigate(`/category/${category}`);
  };

  const toggleChatPopup = () => {
    navigate('/chat');
  };

  const loadNearbyRestaurants = async () => {
    try {
      const location = userLocation || JSON.parse(localStorage.getItem('userLocation') || '{}');
      const lat = location.latitude || 11.0168;
      const lon = location.longitude || 76.9558;
      
      const response = await fetch(`http://localhost:8080/api/restaurants/nearby?lat=${lat}&lon=${lon}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const restaurants = await response.json();
      setNearbyRestaurants(restaurants);
      console.log('Nearby restaurants:', restaurants);
    } catch (error) {
      console.error('Error fetching nearby restaurants:', error);
    }
  };

  const handleRestaurantClick = async (restaurant) => {
    try {
      setSelectedRestaurant(restaurant);
      const response = await fetch(`http://localhost:8080/api/foods/restaurant/${restaurant.id}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const foods = await response.json();
      setRestaurantFoods(foods);
    } catch (error) {
      console.error('Error fetching restaurant foods:', error);
      setRestaurantFoods([]);
    }
  };

  const addToCart = (food) => {
    // Check if cart has items from different restaurant
    if (cart.length > 0 && cart[0].restaurantId !== selectedRestaurant.id) {
      setWarningRestaurant(selectedRestaurant);
      setShowWarning(true);
      return;
    }
    
    setCart(prev => {
      const existingItem = prev.find(item => item.id === food.id);
      if (existingItem) {
        return prev.map(item => 
          item.id === food.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...food, quantity: 1, restaurantId: selectedRestaurant.id }];
    });
  };

  const clearCartAndAdd = (food) => {
    setCart([{ ...food, quantity: 1, restaurantId: selectedRestaurant.id }]);
    setShowWarning(false);
    setShowCart(true);
  };

  const removeFromCart = (foodId) => {
    setCart(prev => {
      const existingItem = prev.find(item => item.id === foodId);
      if (existingItem && existingItem.quantity > 1) {
        return prev.map(item => 
          item.id === foodId 
            ? { ...item, quantity: item.quantity - 1 }
            : item
        );
      }
      return prev.filter(item => item.id !== foodId);
    });
  };

  const getItemQuantity = (foodId) => {
    const item = cart.find(item => item.id === foodId);
    return item ? item.quantity : 0;
  };

  const getTotalAmount = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const placeOrder = async () => {
    if (cart.length === 0 || !deliveryAddress.trim()) return;
    
    try {
      const orderData = {
        userId: user?.id || 'guest',
        restaurantId: cart[0].restaurantId,
        items: cart.map(item => ({
          foodId: item.id,
          foodName: item.name,
          quantity: item.quantity,
          price: item.price,
          totalPrice: item.price * item.quantity
        })),
        totalAmount: getTotalAmount(),
        deliveryAddress: deliveryAddress
      };
      
      const response = await fetch('http://localhost:8080/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      
      if (response.ok) {
        setOrderSuccess(true);
        setCart([]);
        setShowCheckout(false);
        setDeliveryAddress('');
        setTimeout(() => setOrderSuccess(false), 3000);
      }
    } catch (error) {
      console.error('Error placing order:', error);
    }
  };

  const fetchUserOrders = async () => {
    if (!user?.id) return;
    
    try {
      const response = await fetch(`http://localhost:8080/api/orders/user/${user.id}`);
      if (response.ok) {
        const orders = await response.json();
        setUserOrders(orders);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const handleSurpriseMe = async () => {
    navigate('/chat');
    
    setTimeout(() => {
      const userMessage = { type: 'user', content: '🎲 Surprise me with something amazing!' };
      setMessages(prev => [...prev, userMessage]);
      setIsLoading(true);
      
      const sendSurpriseRequest = async () => {
        try {
          const location = userLocation || JSON.parse(localStorage.getItem('userLocation') || '{}');
          const lat = location.latitude || 11.0168;
          const lon = location.longitude || 76.9558;
          
          const response = await fetch(
            `http://localhost:8080/api/recommend/surprise?lat=${lat}&lon=${lon}`,
            {
              method: 'GET',
              headers: { 'Content-Type': 'application/json' }
            }
          );
          
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          
          const data = await response.text();
          setMessages(prev => [...prev, { type: 'ai', content: data }]);
        } catch (e) {
          setMessages(prev => [
            ...prev,
            { type: 'ai', content: `Sorry, something went wrong: ${e.message}` }
          ]);
        } finally {
          setIsLoading(false);
        }
      };
      
      sendSurpriseRequest();
    }, 500);
  };

  const sendMessage = async () => {
  if (!inputValue.trim() || isLoading) return;

  const userMessage = { type: 'user', content: inputValue };
  setMessages(prev => [...prev, userMessage]);
  setIsLoading(true);

  try {
    const location =
      userLocation || JSON.parse(localStorage.getItem('userLocation') || '{}');

    const lat = location.latitude || 11.0168;
    const lon = location.longitude || 76.9558;

    console.log('Sending request to:', `http://localhost:8080/api/recommend?lat=${lat}&lon=${lon}`);
    console.log('Request body:', { prompt: inputValue });

    const response = await fetch(
      `http://localhost:8080/api/recommend?lat=${lat}&lon=${lon}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: inputValue })
      }
    );

    console.log('Response status:', response.status);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.text();
    console.log('Response data:', data);

    setMessages(prev => [...prev, { type: 'ai', content: data }]);
  } catch (e) {
    console.error('Error in sendMessage:', e);
    setMessages(prev => [
      ...prev,
      { type: 'ai', content: `Sorry, something went wrong: ${e.message}` }
    ]);
  } finally {
    setIsLoading(false);
    setInputValue('');
  }
};


  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    
    setInputValue(searchQuery);
    setShowChatPopup(true);
    
    setTimeout(() => {
      const userMessage = { type: 'user', content: searchQuery };
      setMessages(prev => [...prev, userMessage]);
      setIsLoading(true);
      
      const sendSearchRequest = async () => {
        try {
          const location = userLocation || JSON.parse(localStorage.getItem('userLocation') || '{}');
          const lat = location.latitude || 11.0168;
          const lon = location.longitude || 76.9558;
          
          const response = await fetch(
            `http://localhost:8080/api/recommend?lat=${lat}&lon=${lon}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ prompt: searchQuery })
            }
          );
          
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          
          const data = await response.text();
          setMessages(prev => [...prev, { type: 'ai', content: data }]);
        } catch (e) {
          setMessages(prev => [
            ...prev,
            { type: 'ai', content: `Sorry, something went wrong: ${e.message}` }
          ]);
        } finally {
          setIsLoading(false);
          setSearchQuery('');
        }
      };
      
      sendSearchRequest();
    }, 500);
  };

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  return (
    <div className="landing-page">
      <Navbar 
        currentPage="home" 
        showOrders={showOrders}
        setShowOrders={setShowOrders}
        fetchUserOrders={fetchUserOrders}
      />



      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Discover Your Perfect Meal with AI
          </h1>
          <p className="hero-description">
            Get personalized restaurant recommendations and food suggestions powered by artificial intelligence. 
            Find the best dining experiences near you.
          </p>
          
          {!user && (
            <button
              onClick={() => navigate('/register')}
              className="btn-cta"
            >
              Get Started Free
            </button>
          )}
          {user && (
            <div className="restaurant-buttons">
              {/* <button 
                onClick={handleSurpriseMe}
                className="btn-surprise-me"
              >
                🎲 Surprise Me!
              </button> */}
              <button 
                onClick={() => navigate('/chat')}
                className="btn-ai-recommendation"
              >
                🤖 Get AI Recommendation 
              </button>
            </div>
          )}
        </div>
        <div className="hero-image">
          <img 
            src={heroImage} 
            alt="AI-powered dining experience" 
          />
        </div>
      </section>
      <div>

      {/* Nearby Restaurants Section */}
      <section className="nearby-restaurants-section">
        <div className="nearby-container">
          <h2 className="nearby-title">"Life is too short for bad food"</h2>
          <p className="nearby-description">Let AI guide you to culinary perfection, one bite at a time ✨</p>
          
        </div>
      </section>

      {/* Show All Restaurants Section - Only for logged in users */}
      {user && (
        <section className="all-restaurants-section">
          <div className="restaurants-container">
            <div className="restaurants-header">
              <h2 className="restaurants-title">Nearby Restaurants</h2>
              <div className="restaurant-search-container">
                <input
                  type="text"
                  placeholder="Search restaurants by name or cuisine..."
                  className="restaurant-search-input"
                  value={restaurantSearchQuery}
                  onChange={(e) => setRestaurantSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <div className="restaurants-grid">
              {nearbyRestaurants
                .filter(restaurantData => 
                  restaurantData.restaurant.name.toLowerCase().includes(restaurantSearchQuery.toLowerCase()) ||
                  (Array.isArray(restaurantData.restaurant.cuisine) 
                    ? restaurantData.restaurant.cuisine.some(c => c.toLowerCase().includes(restaurantSearchQuery.toLowerCase()))
                    : restaurantData.restaurant.cuisine.toLowerCase().includes(restaurantSearchQuery.toLowerCase()))
                )
                .map((restaurantData, index) => (
                <div key={index} className="restaurant-card" onClick={() => handleRestaurantClick(restaurantData.restaurant)}>
                  <div className="restaurant-image">
                    <div className="price-badge">TWO ITEMS AT ₹{restaurantData.restaurant.avgCostForTwo || restaurantData.avgCostForTwo || 'N/A'}</div>
                    <img 
                      src={restaurantImage}
                      alt={restaurantData.restaurant.name}
                    />
                  </div>
                  <div className="restaurant-info">
                    <h3 className="restaurant-name">{restaurantData.restaurant.name}</h3>
                    <div className="restaurant-meta">
                      <span className="rating-badge">
                        <span className="rating-icon">⭐</span>
                        {restaurantData.restaurant.rating} • {Math.floor(Math.random() * 20) + 20}-{Math.floor(Math.random() * 20) + 30} mins
                      </span>
                    </div>
                    <p className="restaurant-cuisine">{Array.isArray(restaurantData.restaurant.cuisine) ? restaurantData.restaurant.cuisine.join(', ') : restaurantData.restaurant.cuisine}</p>
                    <p className="restaurant-location"> {restaurantData.distanceKm} km away</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Restaurant Foods Modal - Only for logged in users */}
      {user && selectedRestaurant && (
        <div className="foods-modal-overlay" onClick={() => setSelectedRestaurant(null)}>
          <div className="foods-modal" onClick={(e) => e.stopPropagation()}>
            <div className="foods-modal-header">
              <h3>{selectedRestaurant.name} - Menu</h3>
              <button className="close-foods" onClick={() => setSelectedRestaurant(null)}>×</button>
            </div>
            <div className="foods-modal-content">
              {restaurantFoods.length > 0 ? (
                <div className="foods-grid">
                  {restaurantFoods.map((food, index) => (
                    <div key={index} className="food-card">
                      <div className="food-info">
                        <h4 className="food-name">{food.name}</h4>
                        <div className="food-meta">
                          <p className="food-price">₹{food.price}</p>
                          <span className="food-rating">⭐ {food.rating || 4.2}</span>
                        </div>
                        <p className="food-description">{food.description}</p>
                        {food.veg && <span className="veg-badge">🟢 Veg</span>}
                      </div>
                      {getItemQuantity(food.id) === 0 ? (
                        <button 
                          className="add-btn"
                          onClick={() => addToCart(food)}
                        >
                          Add
                        </button>
                      ) : (
                        <div className="quantity-controls">
                          <button 
                            className="quantity-btn minus"
                            onClick={() => removeFromCart(food.id)}
                          >
                            -
                          </button>
                          <span className="quantity-count">{getItemQuantity(food.id)}</span>
                          <button 
                            className="quantity-btn plus"
                            onClick={() => addToCart(food)}
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-foods">No menu items available for this restaurant.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cart Modal */}
      {showCart && cart.length > 0 && (
        <div className="cart-modal-overlay" onClick={() => setShowCart(false)}>
          <div className="cart-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cart-header">
              <h3>Your Cart</h3>
              <div className="cart-header-buttons">
                <button 
                  className="checkout-btn-header"
                  onClick={() => {
                    setShowCart(false);
                    setShowCheckout(true);
                  }}
                >
                  Checkout
                </button>
                <button className="close-cart" onClick={() => setShowCart(false)}>×</button>
              </div>
            </div>
            <div className="cart-items">
              {cart.map((item, index) => (
                <div key={index} className="cart-item">
                  <span className="item-name">{item.name}</span>
                  <span className="item-quantity">x{item.quantity}</span>
                  <span className="item-price">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="cart-total">
              <strong>Total: ₹{getTotalAmount()}</strong>
            </div>
            <button 
              className="order-now-btn"
              onClick={() => {
                setShowCart(false);
                setShowCheckout(true);
              }}
            >
              Checkout
            </button>
          </div>
        </div>
      )}

      {/* Restaurant Warning Modal */}
      {showWarning && (
        <div className="warning-modal-overlay">
          <div className="warning-modal">
            <h3>Different Restaurant</h3>
            <p>Your cart contains items from another restaurant. You can only order from one restaurant at a time.</p>
            <p>Do you want to clear your cart and add items from <strong>{warningRestaurant?.name}</strong>?</p>
            <div className="warning-buttons">
              <button 
                className="btn-cancel-warning"
                onClick={() => setShowWarning(false)}
              >
                Cancel
              </button>
              <button 
                className="btn-clear-cart"
                onClick={() => {
                  setCart([]);
                  setShowWarning(false);
                }}
              >
                Clear Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="checkout-modal-overlay" onClick={() => setShowCheckout(false)}>
          <div className="checkout-modal" onClick={(e) => e.stopPropagation()}>
            <div className="checkout-header">
              <h3>Checkout</h3>
              <button className="close-checkout" onClick={() => setShowCheckout(false)}>×</button>
            </div>
            <div className="checkout-content">
              <div className="order-summary">
                <h4>Order Summary</h4>
                {cart.map((item, index) => (
                  <div key={index} className="checkout-item">
                    <span>{item.name} x{item.quantity}</span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}
                <div className="checkout-total">
                  <strong>Total: ₹{getTotalAmount()}</strong>
                </div>
              </div>
              <div className="address-section">
                <h4>Delivery Address</h4>
                <textarea
                  className="address-input"
                  placeholder="Enter your delivery address..."
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  rows={3}
                />
              </div>
              <button 
                className="place-order-btn"
                onClick={placeOrder}
                disabled={!deliveryAddress.trim()}
              >
                Order Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Orders Modal */}
      {showOrders && (
        <div className="orders-modal-overlay" onClick={() => setShowOrders(false)}>
          <div className="orders-modal" onClick={(e) => e.stopPropagation()}>
            <div className="orders-header">
              <h3>My Orders</h3>
              <button className="close-orders" onClick={() => setShowOrders(false)}>×</button>
            </div>
            <div className="orders-content">
              {userOrders.length > 0 ? (
                userOrders.map((order, index) => (
                  <div key={index} className="order-card">
                    <div className="order-info">
                      <h4>Order #{order.id?.slice(-6)}</h4>
                      <p className="restaurant-name">{order.restaurantName || 'Unknown Restaurant'}</p>
                      <p className="order-status">{order.status}</p>
                      <p className="order-total">₹{order.totalAmount}</p>
                      <p className="order-date">{new Date(order.orderTime).toLocaleDateString()}</p>
                    </div>
                    <div className="order-items">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="order-item">
                          <span>{item.foodName} x{item.quantity}</span>
                          <span>₹{item.totalPrice}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <p className="no-orders">No orders found</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Order Success Message */}
      {orderSuccess && (
        <div className="success-message">
          ✓ Order placed successfully!
        </div>
      )}
          
      
    </div>

      {/* Features Section */}
      <section className="features-section">
        <div className="features-container">
          <h2 className="features-title">
            Why Choose SmartDine AI?
          </h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🤖</div>
              <h3 className="feature-title">AI-Powered</h3>
              <p className="feature-description">Smart recommendations based on your preferences and location</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📍</div>
              <h3 className="feature-title">Location-Based</h3>
              <p className="feature-description">Find the best restaurants and food options near you</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💬</div>
              <h3 className="feature-title">Chat Interface</h3>
              <p className="feature-description">Natural conversation to discover your perfect meal</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {/* <section className="cta-section">
        <h2 className="cta-title">Ready to Find Your Next Favorite Restaurant?</h2>
        <p className="cta-description">
          Join thousands of food lovers discovering amazing dining experiences
        </p>
        <button
          onClick={() => navigate('/register')}
          className="btn-cta-white"
        >
          Start Exploring Now
        </button>
      </section> */}

      {/* Footer */}
      <footer className="footer">
        <p>&copy; 2024 SmartDine AI. All rights reserved.</p>
      </footer>
      
      {/* Checkout Button */}
      {cart.length > 0 && (
        <div className="checkout-floating-btn" onClick={() => setShowCheckout(true)}>
          <span className="checkout-icon">🛒</span>
          <span className="checkout-count">{cart.length}</span>
          <span className="checkout-total">₹{getTotalAmount()}</span>
        </div>
      )}

      {/* Chat Bubble */}
      <div className="chat-bubble" onClick={toggleChatPopup}>
        💬
      </div>

      {/* Chat Popup */}
      {showChatPopup && (
        <div className="chat-popup-overlay" onClick={toggleChatPopup}>
          <div className="chat-popup" onClick={(e) => e.stopPropagation()}>
            <div className="chat-popup-header">
              <h3>SmartDine AI Chat</h3>
              <button className="close-chat" onClick={toggleChatPopup}>×</button>
            </div>
            <div className="chat-popup-messages">
              {messages.length === 0 ? (
                <div className="welcome-message">
                  <p>👋 Hi! I'm your AI food assistant. Ask me about restaurants, cuisines, or food recommendations!</p>
                  <p>Try: "I want rice under ₹500"</p>
                </div>
              ) : (
                messages.map((message, index) => (
                  <div key={index} className={`popup-message ${message.type}`}>
                    {message.type === 'ai' && <span className="ai-icon">🍽️</span>}
                    <div className="message-text" style={{whiteSpace: 'pre-wrap'}}>{message.content}</div>
                  </div>
                ))
              )}
              {isLoading && (
                <div className="popup-message ai">
                  <span className="ai-icon">🍽️</span>
                  <div className="message-text">Thinking...</div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            <div className="chat-popup-input">
              <input
                type="text"
                placeholder="Ask about food recommendations..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isLoading}
              />
              <button 
                onClick={sendMessage}
                disabled={!inputValue.trim() || isLoading}
                className="send-btn"
              >
                ➤
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Location Permission Modal */}
      <LocationPermission 
        isOpen={showLocationPermission}
        onClose={handleLocationPermissionClose}
        onPermissionGranted={handleLocationPermissionGranted}
        onPermissionDenied={denyLocationPermission}
      />
    </div>
  );
};

export default LandingPage;