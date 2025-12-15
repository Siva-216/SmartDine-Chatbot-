import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../css files/FoodCategoryResults.css';

const FoodCategoryResults = () => {
  const { category } = useParams();
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRestaurantsByCategory();
  }, [category]);

  const fetchRestaurantsByCategory = async () => {
    try {
      const response = await fetch(`http://localhost:8080/api/restaurants/category?category=${category}`);
      const data = await response.json();
      setRestaurants(data);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading {category} restaurants...</div>;
  }

  return (
    <div className="category-results">
      <header className="results-header">
        <button onClick={() => navigate('/')} className="back-btn">← Back</button>
        <h1>{category} Restaurants</h1>
      </header>
      
      <div className="restaurants-grid">
        {restaurants.length > 0 ? (
          restaurants.map(restaurant => (
            <div key={restaurant.id} className="restaurant-card">
              <h3>{restaurant.name}</h3>
              <p className="cuisine">{restaurant.cuisine}</p>
              <p className="address">{restaurant.address}</p>
              <div className="rating">⭐ {restaurant.rating}</div>
              <div className="menu-items">
                {restaurant.menu && restaurant.menu
                  .filter(item => item.name.toLowerCase().includes(category.toLowerCase()))
                  .slice(0, 3)
                  .map((item, index) => (
                    <span key={index} className="menu-item">
                      {item.name} - ₹{item.price}
                    </span>
                  ))
                }
              </div>
            </div>
          ))
        ) : (
          <div className="no-results">
            <h3>No {category} restaurants found</h3>
            <p>Try searching for a different food category</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FoodCategoryResults;