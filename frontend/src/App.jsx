import React, { useState } from 'react'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export default function App() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [token, setToken] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password }),
        credentials: 'include'
      })

      if (!res.ok) {
        setError('Login failed. Please check your credentials.')
        setLoading(false)
        return
      }

      const data = await res.json()
      setToken(data.access_token)
      setLoading(false)
    } catch (err) {
      setError('Login failed. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', background: '#f7f7f8' }}>
      <div style={{ width: 360, padding: 24, borderRadius: 12, background: '#fff', boxShadow: '0 6px 24px rgba(0,0,0,0.08)' }}>
        <h2 style={{ margin: 0, marginBottom: 8 }}>Sign in</h2>
        <p style={{ marginTop: 0, color: '#555' }}>Enter your tagger ID as both username and password.</p>
        <form onSubmit={handleSubmit}>
          <label style={{ display: 'block', marginBottom: 8 }}>
            Username
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g., 123"
              style={{ width: '100%', marginTop: 6, padding: '10px 12px', borderRadius: 8, border: '1px solid #ddd' }}
            />
          </label>
          <label style={{ display: 'block', marginBottom: 16 }}>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="same as username"
              style={{ width: '100%', marginTop: 6, padding: '10px 12px', borderRadius: 8, border: '1px solid #ddd' }}
            />
          </label>
          {error && <div style={{ color: '#b00020', marginBottom: 12 }}>{error}</div>}
          <button type="submit" disabled={loading} style={{ width: '100%', padding: '10px 12px', borderRadius: 8, background: '#111827', color: '#fff', border: 'none' }}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        {token && (
          <div style={{ marginTop: 16, fontSize: 12, color: '#333' }}>
            Logged in. Token stored in memory.
          </div>
        )}
      </div>
    </div>
  )
}
