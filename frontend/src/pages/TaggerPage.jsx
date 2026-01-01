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
        // Fetch all tweets and all tags to determine bucket
        const [tweetsRes, tagsRes] = await Promise.all([
          fetch(`${API_BASE}/tweets/`),
          fetch(`${API_BASE}/tags/`),
        ])
        
        if (!tweetsRes.ok || !tagsRes.ok) {
          throw new Error('Failed to fetch tweets or tags')
        }
        
        const allTweets = await tweetsRes.json()
        const allTags = await tagsRes.json()
        
        // Build a map of tweet_id -> tag info
        const tagMap = {}
        allTags.forEach((tag) => {
          if (!tagMap[tag.tweet_id]) {
            tagMap[tag.tweet_id] = tag
          }
        })
        
        // Filter bucket: tweets where first_tagger_id OR second_tagger_id is NULL
        // Prioritize tweets with only one tagger (one NULL, one filled)
        const partiallyTagged = allTweets.filter((t) => {
          const tag = tagMap[t.tweet_id]
          if (!tag) return false // No tag yet, skip
          const hasBoth = tag.first_tagger_id && tag.second_tagger_id
          const hasOne = (tag.first_tagger_id || tag.second_tagger_id) && !(tag.first_tagger_id && tag.second_tagger_id)
          return hasOne // Only one is filled
        })
        
        const untagged = allTweets.filter((t) => {
          const tag = tagMap[t.tweet_id]
          return !tag || (!tag.first_tagger_id && !tag.second_tagger_id)
        })
        
        const bucket = [...partiallyTagged, ...untagged].slice(0, 50)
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
