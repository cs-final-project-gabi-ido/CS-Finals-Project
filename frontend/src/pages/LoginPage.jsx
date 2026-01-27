import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Card, Form, Button, Alert } from 'react-bootstrap'
import './LoginPage.css'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const trimmed = username.trim()
    if (!trimmed) {
      setError('Please enter your tagger ID')
      return
    }

    const taggerId = trimmed

    try {
      setLoading(true)
      
      // First, check if the tagger is banned
      const banCheckRes = await fetch(`${API_BASE}/banned-taggers/${taggerId}`)
      if (banCheckRes.ok) {
        // Tagger is banned
        setError('You have not yet received tagging instructions! Contact your lecturer to coordinate training')
        setLoading(false)
        return
      }
      
      // If not banned (404), proceed with login
      const res = await fetch(`${API_BASE}/taggers/${taggerId}`)
      if (!res.ok) {
        setError('User not found or API unavailable')
        return
      }
      const tagger = await res.json()
      onLogin(tagger)
      navigate(tagger.is_admin ? '/admin' : '/tagger')
    } catch (err) {
      console.error('Login error', err)
      setError('Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page-bg">
      <Container className="d-flex justify-content-center align-items-center min-vh-100">
        <Card className="login-card shadow-lg" style={{ width: '400px' }}>
          <Card.Body className="p-5">
            <h1 className="text-center mb-4" style={{ fontSize: '2.5rem', fontWeight: '300' }}>
              Sign In
            </h1>
            <p className="text-center text-muted mb-4">
              Enter your ID to access the platform.
            </p>

            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-4">
                <Form.Control
                  type="password"
                  placeholder="Enter tagger ID"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  size="lg"
                  className="border-0 border-bottom"
                  style={{ borderRadius: 0}}
                  disabled={loading}
                />
              </Form.Group>

              <Button
                type="submit"
                variant="dark"
                size="lg"
                className="w-100 fw-bold py-2"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </Form>

            
          </Card.Body>
        </Card>
      </Container>
    </div>
  )
}
