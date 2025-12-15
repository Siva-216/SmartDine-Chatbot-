import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'
import { AppProvider } from './context/AppContext'
import LandingPage from './Components/LandingPage'
import Register from './Components/Register'
import Login from './Components/Login'
import FoodCategoryResults from './Components/FoodCategoryResults'
import Chatbot from './Components/Chatbot'
import Profile from './Components/Profile'

function App() {
  return (
    <AppProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/category/:category" element={<FoodCategoryResults />} />
          <Route path="/chat" element={<Chatbot />} />
          <Route path="/profile" element={<Profile />} />

        </Routes>
      </Router>
    </AppProvider>
  )
}

export default App