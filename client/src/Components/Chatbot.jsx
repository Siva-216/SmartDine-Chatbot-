import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import '../css files/Chatbot.css';
import Navbar from './Navbar';

const Chatbot = () => {
  const navigate = useNavigate();
  const { user, userLocation, logout } = useAppContext();
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [userOrders, setUserOrders] = useState([]);
  const [chatHistories, setChatHistories] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [showChatHistory, setShowChatHistory] = useState(false);
  const [editingChatId, setEditingChatId] = useState(null);
  const [editingChatName, setEditingChatName] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
    if (user?.id) {
      fetchChatHistories();
    }
  }, [user]);

  const fetchChatHistories = async () => {
    try {
      const response = await fetch(`http://localhost:8080/api/chat/history/${user.id}`);
      if (response.ok) {
        const histories = await response.json();
        setChatHistories(histories);
      }
    } catch (error) {
      console.error('Error fetching chat histories:', error);
    }
  };

  const createNewChat = async () => {
    const chatName = `Chat ${chatHistories.length + 1}`;
    try {
      const response = await fetch(`http://localhost:8080/api/chat/history/${user.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(chatName)
      });
      if (response.ok) {
        const newChat = await response.json();
        setChatHistories(prev => [...prev, newChat]);
        setCurrentChatId(newChat.id);
        setMessages([]);
        return newChat.id;
      }
    } catch (error) {
      console.error('Error creating new chat:', error);
    }
    return null;
  };

  const loadChat = (chatId) => {
    const chat = chatHistories.find(c => c.id === chatId);
    if (chat) {
      setCurrentChatId(chatId);
      setMessages(chat.messages || []);
    }
  };

  const updateChatName = async (chatId, newName) => {
    try {
      await fetch(`http://localhost:8080/api/chat/history/${user.id}/${chatId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newName)
      });
      setChatHistories(prev => prev.map(chat => 
        chat.id === chatId ? { ...chat, name: newName } : chat
      ));
      setEditingChatId(null);
    } catch (error) {
      console.error('Error updating chat name:', error);
    }
  };

  const deleteChat = async (chatId) => {
    try {
      await fetch(`http://localhost:8080/api/chat/history/${user.id}/${chatId}`, {
        method: 'DELETE'
      });
      setChatHistories(prev => prev.filter(chat => chat.id !== chatId));
      if (currentChatId === chatId) {
        setCurrentChatId(null);
        setMessages([]);
      }
    } catch (error) {
      console.error('Error deleting chat:', error);
    }
  };

  const saveMessage = async (message) => {
    if (currentChatId && user?.id) {
      try {
        await fetch(`http://localhost:8080/api/chat/message/${user.id}/${currentChatId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(message)
        });
      } catch (error) {
        console.error('Error saving message:', error);
      }
    }
  };

  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    // Create new chat if none exists
    let chatId = currentChatId;
    if (!chatId) {
      chatId = await createNewChat();
    }

    const userMessage = { type: 'user', content: inputValue };
    setMessages(prev => [...prev, userMessage]);
    if (chatId) saveMessage(userMessage);
    setIsLoading(true);

    try {
      const location = userLocation || JSON.parse(localStorage.getItem('userLocation') || '{}');
      const lat = location.latitude || 11.0168;
      const lon = location.longitude || 76.9558;

      const response = await fetch(
        `http://localhost:8080/api/recommend?lat=${lat}&lon=${lon}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: inputValue })
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.text();
      const aiMessage = { type: 'ai', content: data };
      setMessages(prev => [...prev, aiMessage]);
      if (chatId || currentChatId) saveMessage(aiMessage);
    } catch (e) {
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

  const handleSurpriseMe = async () => {
    // Create new chat if none exists
    let chatId = currentChatId;
    if (!chatId) {
      chatId = await createNewChat();
    }

    const userMessage = { type: 'user', content: '🎲 Surprise me with something amazing!' };
    setMessages(prev => [...prev, userMessage]);
    if (chatId) saveMessage(userMessage);
    setIsLoading(true);
    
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
      const aiMessage = { type: 'ai', content: data };
      setMessages(prev => [...prev, aiMessage]);
      if (chatId || currentChatId) saveMessage(aiMessage);
    } catch (e) {
      setMessages(prev => [
        ...prev,
        { type: 'ai', content: `Sorry, something went wrong: ${e.message}` }
      ]);
    } finally {
      setIsLoading(false);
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

  return (
    <div className="chatbot-page">
      <Navbar 
        currentPage="chat" 
        showOrders={showOrders}
        setShowOrders={setShowOrders}
        fetchUserOrders={fetchUserOrders}
      />
      
      <div className="chatbot-container">
        <div className="chat-sidebar">
          <button onClick={createNewChat} className="new-chat-btn">+ New Chat</button>
          <div className="chat-history-list">
            {chatHistories.map(chat => (
              <div key={chat.id} className="chat-history-item">
                {editingChatId === chat.id ? (
                  <input
                    value={editingChatName}
                    onChange={(e) => setEditingChatName(e.target.value)}
                    onBlur={() => updateChatName(chat.id, editingChatName)}
                    onKeyPress={(e) => e.key === 'Enter' && updateChatName(chat.id, editingChatName)}
                    autoFocus
                  />
                ) : (
                  <span 
                    onClick={() => loadChat(chat.id)}
                    className={currentChatId === chat.id ? 'active-chat' : ''}
                  >
                    {chat.name}
                  </span>
                )}
                <div className="chat-actions">
                  <button onClick={() => {
                    setEditingChatId(chat.id);
                    setEditingChatName(chat.name);
                  }}>✏️</button>
                  <button onClick={() => deleteChat(chat.id)}>🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="chat-main">
          <div className="chat-messages">
          {messages.length === 0 ? (
            <div className="welcome-message">
              <p>👋 Hi! I'm your AI food assistant. Ask me about restaurants, cuisines, or food recommendations!</p>
              <p>Try: "I want rice under ₹500"</p>
            </div>
          ) : (
            messages.map((message, index) => (
              <div key={index} className={`message ${message.type}`}>
                {message.type === 'ai' && <span className="ai-icon">🍽️</span>}
                <div className="message-text" style={{whiteSpace: 'pre-wrap'}}>{message.content}</div>
              </div>
            ))
          )}
          {isLoading && (
            <div className="message ai">
              <span className="ai-icon">🍽️</span>
              <div className="message-text">Thinking...</div>
            </div>
          )}
          <div ref={messagesEndRef} />
          </div>
          
          <div className="chat-input">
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
          <button 
            onClick={handleSurpriseMe}
            disabled={isLoading}
            className="surprise-btn"
          >
            🎲 Surprise Me!
          </button>
          </div>
        </div>
      </div>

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
    </div>
  );
};

export default Chatbot;