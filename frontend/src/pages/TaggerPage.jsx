import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Button } from 'react-bootstrap'
import TaggerDesign from '../components/tagger/TaggerDesign'
import './TaggerPage.css'

// MOCK DATA: Replace with API call to /tweets endpoint; limited to 50 per session
const MOCK_TWEETS = [
  { id: 1, author: 'User A', content: 'This is amazing! #AI #MachineLearning', words: ['amazing', 'AI', 'MachineLearning'] },
  { id: 2, author: 'User B', content: 'Worst experience ever. Very disappointed.', words: ['Worst', 'disappointed'] },
  { id: 3, author: 'User C', content: 'Just a regular day at work', words: ['regular', 'work'] },
  { id: 4, author: 'User D', content: 'Love this new feature! Perfect!', words: ['Love', 'Perfect'] },
  { id: 5, author: 'User E', content: 'Need improvement in this area', words: ['need', 'improvement'] },
]

export default function TaggerPage({ user, onLogout }) {
  const navigate = useNavigate()
  const [tweets] = useState(MOCK_TWEETS)

  const handleLogout = () => {
    onLogout()
    navigate('/')
  }

  const limitedTweets = tweets.slice(0, 50)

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
        <TaggerDesign tweets={limitedTweets} taggerId={user?.id} />
      </Container>
    </div>
  )
}
