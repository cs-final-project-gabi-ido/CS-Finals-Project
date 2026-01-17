import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Button, Spinner, Alert } from 'react-bootstrap'
import TaggerDesign from '../components/tagger/TaggerDesign'
import './TaggerPage.css'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

export default function TaggerPage({ user, onLogout }) {
  const navigate = useNavigate()
  const [tweets, setTweets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch tagger's bucket of tweets on mount
  useEffect(() => {
    const fetchTweets = async () => {
      try {
        setLoading(true)
        // Use filtered backend endpoint: only untagged or partially tagged, excluding expert-tagged tweets
        const tweetsRes = await fetch(`${API_BASE}/tweets/for_tagging?limit=50`)
        if (!tweetsRes.ok) {
          throw new Error('Failed to fetch tweets for tagging')
        }
        const bucket = await tweetsRes.json()
        setTweets(bucket)
        setLoading(false)
      } catch (err) {
        console.error('Error fetching tweets:', err)
        setError(err.message)
        setLoading(false)
      }
    }
    
    fetchTweets()
  }, [user?.id])

  const handleLogout = () => {
    onLogout()
    navigate('/')
  }

  if (loading) {
    return (
      <div className="tagger-page-bg">
        <Container fluid className="py-4">
          <div className="text-center py-5">
            <Spinner animation="border" />
            <p className="mt-3 text-muted">Loading your tweets...</p>
          </div>
        </Container>
      </div>
    )
  }

  if (error) {
    return (
      <div className="tagger-page-bg">
        <Container fluid className="py-4">
          <Alert variant="danger">Error loading tweets: {error}</Alert>
        </Container>
      </div>
    )
  }

  return (
    <div className="tagger-page-bg">
      <Container fluid className="py-4">
        {/* Header with logout */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="mb-0">Tagger Dashboard</h2>
            <p className="text-muted mb-0">Hello, {user?.name || user?.username}</p>
          </div>
          <div className="d-flex gap-3 align-items-center">
            <Button variant="outline-danger" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>

        {/* Design content */}
        <TaggerDesign tweets={tweets} taggerId={user?.id} />
      </Container>
    </div>
  )
}
