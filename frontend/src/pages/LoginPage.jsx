import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Card, Form, Button, Alert } from 'react-bootstrap'
import './LoginPage.css'

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    // MOCK: Hardcoded admin/tagger check. Replace with real API call later.
    if (!username.trim()) {
      setError('Please enter a username')
      return
    }

    // Placeholder logic: 'admin' goes to admin page, 'tagger' goes to tagger page, anything else is invalid
    if (username.toLowerCase() === 'admin' || username.toLowerCase() === 'tagger') {
      onLogin(username)
      navigate(`/${username.toLowerCase()}`)
    } else {
      setError(`Invalid username. Use 'admin' or 'tagger' for now.`)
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
              Enter your username to access the platform.
            </p>

            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-4">
                <Form.Control
                  type="text"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  size="lg"
                  className="border-0 border-bottom"
                  style={{ borderRadius: 0 }}
                />
              </Form.Group>

              <Button
                type="submit"
                variant="dark"
                size="lg"
                className="w-100 fw-bold py-2"
              >
                Sign In
              </Button>
            </Form>

            <div className="mt-4 pt-3 border-top text-center">
              <p className="text-muted small mb-0">
                Demo: Use 'admin' or 'tagger' as username
              </p>
            </div>
          </Card.Body>
        </Card>
      </Container>
    </div>
  )
}
