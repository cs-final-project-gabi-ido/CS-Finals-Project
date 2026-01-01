import React, { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import LoginPage from './pages/LoginPage'
import TaggerPage from './pages/TaggerPage'
import AdminPage from './pages/AdminPage'

export default function App() {
  const [user, setUser] = useState(null)

  const handleLogin = (tagger) => {
    // tagger shape: { tagger_id, tagger_name, is_admin }
    setUser({
      id: tagger.tagger_id,
      name: tagger.tagger_name,
      isAdmin: Boolean(tagger.is_admin),
    })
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
          element={user && !user.isAdmin ? <TaggerPage user={user} onLogout={handleLogout} /> : <Navigate to="/" />}
        />
        <Route
          path="/admin"
          element={user?.isAdmin ? <AdminPage user={user} onLogout={handleLogout} /> : <Navigate to="/" />}
        />
      </Routes>
    </BrowserRouter>
  )
}
