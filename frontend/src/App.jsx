import React, { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import LoginPage from './pages/LoginPage'
import TaggerPage from './pages/TaggerPage'
import AdminPage from './pages/AdminPage'

export default function App() {
  // MOCK: Placeholder for user state. Later replace with API-based auth.
  const [user, setUser] = useState(null)

  const handleLogin = (username) => {
    setUser({ username, role: username === 'admin' ? 'admin' : 'tagger' })
  }

  const handleLogout = () => {
    setUser(null)
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage onLogin={handleLogin} />} />
        <Route
          path="/tagger"
          element={user?.role === 'tagger' ? <TaggerPage user={user} onLogout={handleLogout} /> : <Navigate to="/" />}
        />
        <Route
          path="/admin"
          element={user?.role === 'admin' ? <AdminPage user={user} onLogout={handleLogout} /> : <Navigate to="/" />}
        />
      </Routes>
    </BrowserRouter>
  )
}
