import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import LoginPage from './pages/LoginPage'
import TaggerPage from './pages/TaggerPage'
import AdminPage from './pages/AdminPage'
import Analytics from './components/analytics/Analytics.jsx'
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

export default function App() {
  const queryClient = new QueryClient();

  const [user, setUser] = useState(() => {
    // Initialize user from localStorage if available
    const savedUser = localStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  const handleLogin = (tagger) => {
    // tagger shape: { tagger_id, tagger_name, is_admin }
    const userData = {
      id: tagger.tagger_id,
      name: tagger.tagger_name,
      isAdmin: Boolean(tagger.is_admin),
    }
    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('user')
  }

  return (
    <QueryClientProvider client={queryClient}>

      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LoginPage onLogin={handleLogin} />} />
          <Route
            path="/tagger"
            element={user && !user.isAdmin ? <TaggerPage user={user} onLogout={handleLogout} /> : <Navigate to="/" />}
          />
          <Route
            path="/admin"
            element={user?.isAdmin ? <AdminPage user={user} onLogout={handleLogout} /> : <Navigate to="/" />}
          />
          <Route
            path="/admin/analytics"
            element={
              user?.isAdmin ? (
                <Analytics />
              ) : (
                <Navigate to="/" />
              )
            }
          />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>

  )
}
